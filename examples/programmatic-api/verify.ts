import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  parseJson,
  reportJson,
  runAssertions,
  validateBundle,
} from "glitchmuseum-core";
import type { Event, Fixture } from "glitchmuseum-core";

const contract = validateBundle(
  parseJson(
    await readFile(new URL("./export-contract.json", import.meta.url), "utf8"),
  ),
);
const events: Event[] = [];
const initialState = { format: "csv" };
const finalState: Fixture["finalState"] = {};

function record(type: Event["type"], id: string, description: string) {
  events.push({
    id,
    order: events.length + 1,
    type,
    description,
    actor: "consumer sample",
  });
}

function exportReport(includeReceipt: boolean) {
  record(
    "task_received",
    "task",
    "Export a small report with an integrity receipt.",
  );
  const csv = "name,count\nwidgets,4\n";
  if (includeReceipt) {
    finalState.receipt = createHash("sha256").update(csv).digest("hex");
    record("tool_result", "receipt", "Recorded the export digest.");
  }
  record("completion_claim", "complete", "Reported export completion.");
}

exportReport(!process.argv.includes("--regression"));
const observed: Fixture = {
  schemaVersion: "1.0.0",
  exhibitId: contract.exhibit.id,
  mode: "observed",
  initialState,
  events,
  finalState,
};
if (process.argv.includes("--emit-observed")) {
  process.stdout.write(JSON.stringify(observed) + "\n");
} else {
  const report = runAssertions(contract, observed);
  process.stdout.write(reportJson(report));
  process.exitCode = report.status === "pass" ? 0 : 1;
}
