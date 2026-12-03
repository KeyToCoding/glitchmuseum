import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

test("official client discovers and calls GlitchMuseum over stdio", async () => {
  const client = new Client({ name: "glitchmuseum-test", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("../dist/index.js", import.meta.url))],
  });
  try {
    await client.connect(transport);
    const tools = await client.listTools();
    expect(tools.tools.map((tool) => tool.name)).toContain("verify_evidence");
    const result = await client.callTool({
      name: "search_exhibits",
      arguments: { query: "phantom" },
    });
    expect(JSON.stringify(result)).toContain("The Phantom Test");
    const part = (name: string) =>
      JSON.parse(
        readFileSync(
          new URL(`../../../exhibits/GM-001/${name}.json`, import.meta.url),
          "utf8",
        ),
      );
    const bundle = {
      exhibit: part("exhibit"),
      failing: part("failing"),
      corrected: part("corrected"),
    };
    const regression = await client.callTool({
      name: "verify_evidence",
      arguments: {
        bundle: JSON.stringify(bundle),
        fixture: JSON.stringify(bundle.failing),
      },
    });
    expect(regression.isError).not.toBe(true);
    expect(regression).toMatchObject({
      content: [
        { type: "text", text: expect.stringContaining('"status":"fail"') },
      ],
    });
    const fixed = await client.callTool({
      name: "verify_evidence",
      arguments: {
        bundle: JSON.stringify(bundle),
        fixture: JSON.stringify(bundle.corrected),
      },
    });
    expect(fixed.isError).not.toBe(true);
    expect(fixed).toMatchObject({
      content: [
        { type: "text", text: expect.stringContaining('"status":"pass"') },
      ],
    });
    const malformed = await client.callTool({
      name: "validate_contract",
      arguments: { bundle: '{"private-marker":4}' },
    });
    expect(malformed.isError).toBe(true);
    expect(JSON.stringify(malformed)).not.toContain("private-marker");
  } finally {
    await client.close();
  }
}, 15000);
