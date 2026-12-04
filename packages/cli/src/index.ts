#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import {
  benchmarkCatalog,
  compareEvidence,
  createRegistry,
  exportOtlpTools,
  importOtlpTools,
  importTrace,
  isTraceFormat,
  traceFormats,
  suggestEvidenceChecks,
  loadPortablePack,
  reportJson,
  runAssertions,
  scanSensitive,
  validateBundle,
  validateExhibit,
  validateFixture,
  verifyPack,
} from "glitchmuseum-core";
import type { Bundle, Pack, Report } from "glitchmuseum-core";
import { readLocalJson, readLocalTrace } from "./files.js";

import { exchange } from "./bridge.js";

const help = `GlitchMuseum • offline agent regression tests

Usage:
  glitchmuseum list [--json]
  glitchmuseum show <exhibit-id> [--json]
  glitchmuseum validate <exhibit-or-bundle.json> [--json]
  glitchmuseum verify <exhibit-id|bundle.json> [--fixture failing|corrected] [--json]
  glitchmuseum verify <exhibit-id|bundle.json> --observed <fixture.json> [--json]
  glitchmuseum compare <before.json> <after.json> [--contract bundle.json] [--json]
  glitchmuseum suggest <before.json> <after.json> [--json]
  glitchmuseum import-trace <format> <trace.json|trace.jsonl> <exhibit-id>
  glitchmuseum import-otlp <trace.json> <exhibit-id> [--trace-id id]
  glitchmuseum pack list [--json]
  glitchmuseum pack verify <pack-id|portable-pack.json> [--fixture failing|corrected] [--json]
  glitchmuseum pack export <pack-id>
  glitchmuseum export <exhibit-id>
  glitchmuseum export-otlp <observed.json>
  glitchmuseum registry --json
  glitchmuseum benchmark [--json]
  glitchmuseum bridge
  glitchmuseum --help | --version

Example (run from the directory containing observed.json):
  glitchmuseum verify GM-001 --observed ./observed.json --json

JSON inputs must stay inside the working directory. Fixture defaults to corrected.
Exit codes: 0 success, 1 regression, 2 invalid input or operational error.`;

async function readCatalog() {
  const file = new URL("../data/catalog.json", import.meta.url);
  return JSON.parse(await readFile(file, "utf8")) as {
    bundles: Bundle[];
    packs: Pack[];
  };
}

function findExhibit(bundles: Bundle[], id: string) {
  const bundle = bundles.find((item) => item.exhibit.id === id);
  if (!bundle) throw new Error("Unknown exhibit ID.");
  return bundle;
}

function displayReport(report: Report): string {
  return [
    report.status.toUpperCase() +
      "  " +
      report.exhibitId +
      " (" +
      report.fixture +
      ")",
    ...report.results.map(
      (result) =>
        "  " +
        (result.passed ? "PASS" : "FAIL") +
        "  " +
        terminalText(result.description) +
        " — " +
        terminalText(result.detail),
    ),
    report.counts.passed + "/" + report.counts.total + " checks passed",
  ].join("\n");
}

function terminalText(text: string) {
  return Array.from(text, (character) => {
    const point = character.codePointAt(0)!;
    return point < 32 ||
      (point >= 127 && point <= 159) ||
      /[\u202a-\u202e\u2066-\u2069]/u.test(character)
      ? "\\u" + point.toString(16).padStart(4, "0")
      : character;
  }).join("");
}

function output(value: unknown) {
  console.log(JSON.stringify(value, null, 2));
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean" },
      json: { type: "boolean" },
      fixture: { type: "string" },
      observed: { type: "string" },
      contract: { type: "string" },
      "trace-id": { type: "string" },
    },
  });
  const [command, subcommand, target] = positionals;
  const mode = values.fixture ?? "corrected";
  if (mode !== "corrected" && mode !== "failing")
    throw new Error("Fixture must be failing or corrected.");
  const verify =
    command === "verify" || (command === "pack" && subcommand === "verify");
  if (values.fixture && !verify)
    throw new Error("--fixture requires a verify command.");
  const observedPath = values.observed;
  const useObserved = observedPath !== undefined;
  if (useObserved && (command !== "verify" || values.fixture !== undefined)) {
    throw new Error("--observed requires exhibit verify without --fixture.");
  }
  if (values.help || (!command && !values.version)) {
    console.log(help);
    return 0;
  }
  if (values.version && !command) {
    const { version } = JSON.parse(
      await readFile(new URL("../package.json", import.meta.url), "utf8"),
    );
    console.log(version);
    return 0;
  }
  if (values.version || !command) throw new Error("Invalid version command.");

  if (command === "import-trace" && target && positionals.length === 4) {
    if (!isTraceFormat(subcommand))
      throw new Error(
        "Choose a supported trace format. " + traceFormats.join(", "),
      );
    if (values["trace-id"] !== undefined || values.contract !== undefined)
      throw new Error("Unexpected import-trace option.");
    const preview = importTrace(await readLocalTrace(target), subcommand);
    output(
      validateFixture({
        schemaVersion: "1.0.0",
        exhibitId: positionals[3],
        mode: "observed",
        initialState: {},
        events: preview.events,
        finalState: {},
      }),
    );
    console.error(
      `Retained ${preview.events.length} tool events. Review the fixture before sharing.`,
    );
    return 0;
  }
  if (values["trace-id"] !== undefined && command !== "import-otlp")
    throw new Error("--trace-id requires import-otlp.");
  if (
    command === "import-otlp" &&
    subcommand &&
    target &&
    positionals.length === 3
  ) {
    const result = importOtlpTools(
      await readLocalJson(subcommand),
      target,
      values["trace-id"],
    );
    output(result.fixture);
    if (result.skippedSpans)
      console.error("Skipped " + result.skippedSpans + " non-tool spans.");
    return 0;
  }
  if (command === "export-otlp" && subcommand && positionals.length === 2) {
    if (values.contract !== undefined)
      throw new Error("Unexpected export-otlp option.");
    output(exportOtlpTools(await readLocalJson(subcommand)));
    return 0;
  }
  if (values.contract !== undefined && command !== "compare")
    throw new Error("--contract requires compare.");
  if (
    (command === "compare" || command === "suggest") &&
    subcommand &&
    target &&
    positionals.length === 3
  ) {
    const before = await readLocalJson(subcommand);
    const after = await readLocalJson(target);
    if (command === "suggest") {
      const suggestions = suggestEvidenceChecks(before, after);
      if (values.json) output(suggestions);
      else if (!suggestions.length)
        console.log("No candidate checks proposed.");
      else
        for (const { reason, assertion } of suggestions)
          console.log(reason + "\n  " + assertion.id);
    } else {
      const summary = compareEvidence(
        before,
        after,
        values.contract === undefined
          ? undefined
          : await readLocalJson(values.contract),
      );
      if (values.json) output(summary);
      else {
        console.log(
          summary.exhibitId +
            " • " +
            summary.events.length +
            " event differences",
        );
        for (const event of summary.events)
          console.log(
            "  " +
              event.status +
              " " +
              event.type +
              " (" +
              (event.beforeOrder ?? "—") +
              " → " +
              (event.afterOrder ?? "—") +
              ")",
          );
        if (summary.assessment)
          console.log(
            "Checks: " +
              summary.assessment.before.toUpperCase() +
              " → " +
              summary.assessment.after.toUpperCase(),
          );
      }
    }
    return 0;
  }
  if (command === "bridge" && positionals.length === 1) {
    output(await exchange());
    return 0;
  }
  if (command === "registry" && positionals.length === 1) {
    const { bundles, packs } = await readCatalog();
    const registry = createRegistry(bundles, packs);
    if (values.json) output(registry);
    else
      for (const { id, kind, title } of registry.entries)
        console.log(id + "  " + kind + "  " + title);
    return 0;
  }
  if (command === "benchmark" && positionals.length === 1) {
    const results = benchmarkCatalog((await readCatalog()).bundles);
    const count = results.filter(({ detected }) => detected).length;
    if (values.json) output({ samples: 7, count, cases: results });
    else
      for (const result of results)
        console.log(
          result.exhibitId +
            " " +
            (result.detected ? "detected" : "unexpected verdict"),
        );
    return count === results.length ? 0 : 1;
  }
  if (command === "validate" && subcommand && positionals.length === 2) {
    const raw = await readLocalJson(subcommand);
    const warnings = scanSensitive(raw);
    const isBundle =
      typeof raw === "object" && raw !== null && Object.hasOwn(raw, "exhibit");
    const exhibit = isBundle
      ? validateBundle(raw).exhibit
      : validateExhibit(raw);
    const fingerprintChecked = isBundle && exhibit.fingerprint !== undefined;
    if (values.json)
      output({ valid: true, id: exhibit.id, fingerprintChecked, warnings });
    else {
      console.log("Valid GlitchSpec • " + exhibit.id);
      if (fingerprintChecked)
        console.log("Paired content fingerprint matches.");
      if (warnings.length)
        console.log("Review possible sensitive data: " + warnings.join(", "));
    }
    return 0;
  }

  if (command === "verify" && subcommand && positionals.length === 2) {
    const bundle = /^GM-[0-9]{3,8}$/.test(subcommand)
      ? findExhibit((await readCatalog()).bundles, subcommand)
      : validateBundle(await readLocalJson(subcommand));
    const fixture = useObserved
      ? validateFixture(await readLocalJson(observedPath))
      : bundle[mode];
    if (useObserved && fixture.mode !== "observed")
      throw new Error("--observed requires a fixture with mode observed.");
    const report = runAssertions(bundle, fixture);
    if (values.json) process.stdout.write(reportJson(report));
    else console.log(displayReport(report));
    return report.status === "pass" ? 0 : 1;
  }

  if (
    command === "pack" &&
    subcommand === "verify" &&
    target?.toLowerCase().endsWith(".json") &&
    positionals.length === 3
  ) {
    return printPack(await readLocalJson(target), mode, values.json);
  }

  const catalog = await readCatalog();
  if (command === "list" && positionals.length === 1) {
    const exhibits = catalog.bundles.map(({ exhibit }) => ({
      id: exhibit.id,
      title: exhibit.title,
      category: exhibit.category,
    }));
    if (values.json) output(exhibits);
    else
      for (const exhibit of exhibits)
        console.log(
          exhibit.id.padEnd(10) + exhibit.title + "  /  " + exhibit.category,
        );
    return 0;
  }
  if (
    (command === "show" || command === "export") &&
    subcommand &&
    positionals.length === 2
  ) {
    const bundle = findExhibit(catalog.bundles, subcommand);
    if (command === "export") output(bundle);
    else if (values.json) output(bundle.exhibit);
    else
      console.log(
        bundle.exhibit.id +
          "  " +
          bundle.exhibit.title +
          "\n" +
          bundle.exhibit.summary +
          "\n" +
          bundle.exhibit.sourceType +
          " / " +
          bundle.exhibit.verificationStatus +
          "\n" +
          bundle.exhibit.fingerprint,
      );
    return 0;
  }
  if (command === "pack" && subcommand === "list" && positionals.length === 2) {
    if (values.json) output(catalog.packs);
    else
      for (const pack of catalog.packs)
        console.log(
          pack.id +
            "  " +
            pack.version +
            "  (" +
            pack.exhibits.length +
            " exhibits)",
        );
    return 0;
  }
  if (
    command === "pack" &&
    (subcommand === "verify" || subcommand === "export") &&
    target &&
    positionals.length === 3
  ) {
    const pack = catalog.packs.find(({ id }) => id === target);
    if (!pack) throw new Error("Unknown pack ID.");
    const bundles = pack.exhibits.map(({ id }) =>
      findExhibit(catalog.bundles, id),
    );
    const portable = loadPortablePack({ pack, bundles });
    if (subcommand === "export") {
      output(portable);
      return 0;
    }
    return printPack(portable, mode, values.json);
  }
  throw new Error(
    "Unknown command or invalid arguments. Run glitchmuseum --help.",
  );
}

function printPack(
  input: unknown,
  mode: "failing" | "corrected",
  json?: boolean,
) {
  const report = verifyPack(input, mode);
  if (json) process.stdout.write(reportJson(report));
  else
    console.log(
      report.packId +
        " v" +
        report.version +
        "\n\n" +
        report.reports.map(displayReport).join("\n\n"),
    );
  return report.status === "pass" ? 0 : 1;
}

try {
  process.exitCode = await main();
} catch (error) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  if (process.argv.includes("--json"))
    console.error(JSON.stringify({ error: message }));
  else
    console.error(
      "GlitchMuseum: " + message.split("\n").map(terminalText).join("\n"),
    );
  process.exitCode = 2;
}
