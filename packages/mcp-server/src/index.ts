#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import {
  compareEvidence,
  parseJson,
  runAssertions,
  validateBundle,
  suggestEvidenceChecks,
} from "glitchmuseum-core";
import type { Bundle } from "glitchmuseum-core";

const metadata = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

const bundledCatalog = JSON.parse(
  await readFile(new URL("./catalog.json", import.meta.url), "utf8"),
) as { bundles: Bundle[] };
const catalog = bundledCatalog.bundles.map(({ exhibit }) => ({
  id: exhibit.id,
  title: exhibit.title,
  category: exhibit.category,
  sourceType: exhibit.sourceType,
  verificationStatus: exhibit.verificationStatus,
}));
const jsonText = z.string().max(1_048_576);
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
} as const;

function json(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}
function checked(operation: () => unknown) {
  try {
    return json(operation());
  } catch {
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: "Invalid or incompatible GlitchSpec data. Check JSON format, exhibit IDs, and input limits.",
        },
      ],
    };
  }
}

serveStdio(() => {
  const server = new McpServer({
    name: "glitchmuseum",
    version: metadata.version,
  });
  server.registerTool(
    "search_exhibits",
    {
      description: "Search the public exhibits bundled with the local server.",
      inputSchema: z.strictObject({ query: z.string().max(120).optional() }),
      annotations,
    },
    async ({ query }) => {
      const term = query?.trim().toLowerCase() ?? "";
      return json(
        catalog.filter((item) =>
          Object.values(item).some((value) =>
            value.toLowerCase().includes(term),
          ),
        ),
      );
    },
  );
  server.registerTool(
    "validate_contract",
    {
      description:
        "Validate supplied portable bundle JSON and check its fingerprint when present.",
      inputSchema: z.strictObject({ bundle: jsonText }),
      annotations,
    },
    async ({ bundle }) =>
      checked(() => {
        const { exhibit } = validateBundle(parseJson(bundle));
        return {
          valid: true,
          id: exhibit.id,
          revision: exhibit.revision,
          fingerprintChecked: Boolean(exhibit.fingerprint),
        };
      }),
  );
  server.registerTool(
    "verify_evidence",
    {
      description:
        "Run the local evaluator on supplied bundle and fixture JSON. Returns counts without report text or payload values.",
      inputSchema: z.strictObject({ bundle: jsonText, fixture: jsonText }),
      annotations,
    },
    async ({ bundle, fixture }) =>
      checked(() => {
        const { exhibitId, status, counts } = runAssertions(
          parseJson(bundle),
          parseJson(fixture),
        );
        return { exhibitId, status, counts };
      }),
  );
  const pairInput = z.strictObject({ before: jsonText, after: jsonText });
  server.registerTool(
    "compare_evidence",
    {
      description:
        "Compare two supplied fixtures. Returns a summary without event payloads.",
      inputSchema: pairInput,
      annotations,
    },
    async ({ before, after }) =>
      checked(() => compareEvidence(parseJson(before), parseJson(after))),
  );
  server.registerTool(
    "suggest_checks",
    {
      description:
        "Propose reviewable regression rules from two supplied fixtures.",
      inputSchema: pairInput,
      annotations,
    },
    async ({ before, after }) =>
      checked(() => suggestEvidenceChecks(parseJson(before), parseJson(after))),
  );
  return server;
});
