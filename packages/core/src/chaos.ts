import { fingerprintBundle } from "./fingerprint.js";
import type { Bundle } from "./schema.js";
import { validateBundle } from "./validate.js";

export const scenarios = {
  timeout: {
    id: "GM-910001",
    name: "Deadline exceeded",
    receipt: { error: "timeout" },
  },
  empty: { id: "GM-910002", name: "Empty tool response", receipt: {} },
  toolError: {
    id: "GM-910003",
    name: "Tool returns an error",
    receipt: { error: "tool-error" },
  },
  invalidJson: {
    id: "GM-910004",
    name: "Malformed tool data",
    receipt: { error: "invalid-json" },
  },
  duplicate: {
    id: "GM-910005",
    name: "Duplicate tool response",
    receipt: { error: "duplicate-result" },
  },
} as const;

export function createFaultScenario(
  template: unknown,
  fault: keyof typeof scenarios,
) {
  const bundle: Bundle = validateBundle(template);
  if (bundle.exhibit.id !== "GM-005")
    throw new Error("Fault scenarios use the GM-005 template.");
  const scenario = scenarios[fault];
  const title = scenario.name;
  bundle.exhibit.id = scenario.id;
  bundle.exhibit.slug = "fault-" + fault.toLowerCase();
  bundle.exhibit.title = title;
  bundle.exhibit.summary =
    "Model a tool response and check whether the handoff recognizes the failure.";
  bundle.exhibit.description =
    title + " is represented as a synthetic receipt from a local fixture.";
  bundle.exhibit.environment =
    "In-memory synthetic fixtures. No request is sent to a tool or server.";
  bundle.exhibit.attribution =
    "GlitchMuseum scenario derived from The Silent Failure (GM-005).";
  bundle.exhibit.limitations = [
    "This scenario models evidence and does not measure transport or client behavior.",
  ];
  for (const fixture of [bundle.failing, bundle.corrected]) {
    fixture.exhibitId = scenario.id;
    const index = fixture.events.findIndex((event) => event.id === "result");
    const result = fixture.events[index];
    if (!result) throw new Error("Fault template lacks the tool response.");
    result.description = title;
    result.output = scenario.receipt;
    if (fault === "duplicate") {
      fixture.events.splice(index + 1, 0, {
        ...result,
        id: "duplicate-receipt",
      });
      fixture.events.forEach((event, position) => {
        event.order = position + 1;
      });
    }
  }
  bundle.exhibit.events = bundle.failing.events;
  bundle.exhibit.fingerprint = fingerprintBundle(bundle);
  return validateBundle(bundle);
}
