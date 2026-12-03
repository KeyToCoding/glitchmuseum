import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  createFaultScenario,
  fingerprintBundle,
  runAssertions,
  scenarios,
  suggestEvidenceChecks,
  validateBundle,
} from "../src/index.js";

function bundle(id: string) {
  const part = (name: string): unknown =>
    JSON.parse(
      readFileSync(
        new URL(`../../../exhibits/${id}/${name}.json`, import.meta.url),
        "utf8",
      ),
    );
  return validateBundle({
    exhibit: part("exhibit"),
    failing: part("failing"),
    corrected: part("corrected"),
  });
}

test("all built-in fault scenarios preserve the expected FAIL/PASS pair", () => {
  const source = bundle("GM-005");
  const fingerprints = Object.keys(scenarios).map((fault) => {
    const scenario = createFaultScenario(
      source,
      fault as keyof typeof scenarios,
    );
    expect(runAssertions(scenario, scenario.failing).status).toBe("fail");
    expect(runAssertions(scenario, scenario.corrected).status).toBe("pass");
    expect(scenario.exhibit.fingerprint).toBe(fingerprintBundle(scenario));
    return scenario.exhibit.fingerprint;
  });
  expect(new Set(fingerprints).size).toBe(Object.keys(scenarios).length);
  expect(source.exhibit.id).toBe("GM-005");
});

test("inferred rules for duplicate, error and ordering differences fail then pass", () => {
  const source = bundle("GM-005");
  const result = {
    id: "receipt",
    type: "tool_result" as const,
    order: 2,
    actor: "runner",
    description: "Recorded result",
  };
  const completion = {
    ...result,
    id: "completion",
    type: "completion_claim" as const,
    order: 1,
  };
  const before = {
    ...source.failing,
    events: [
      completion,
      { ...result, output: { outcome: "error" } },
      { ...result, id: "receipt-repeat", order: 3 },
    ],
  };
  const after = {
    ...source.corrected,
    events: [result, { ...completion, order: 3 }],
  };
  const assertions = suggestEvidenceChecks(before, after).map(
    (item) => item.assertion,
  );
  expect(assertions.map(({ op }) => op)).toEqual([
    "countAtMost",
    "eventAbsent",
    "eventOrder",
  ]);
  source.exhibit.assertions = assertions;
  source.failing = before;
  source.corrected = after;
  source.exhibit.events = before.events;
  source.exhibit.fingerprint = fingerprintBundle(source);
  expect(runAssertions(source, before).counts.failed).toBe(3);
  expect(runAssertions(source, after).counts.passed).toBe(3);
});
