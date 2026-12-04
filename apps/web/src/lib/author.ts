import {
  fingerprintBundle,
  runAssertions,
  scanSensitive,
  validateBundle,
} from "glitchmuseum-core";
import type { Assertion, Bundle, Event, Exhibit } from "glitchmuseum-core";

export const signals = [
  "tool_called",
  "tool_result",
  "successful result",
  "failed result",
  "error_detected",
  "completion_claim",
  "test_finished",
] as const;
export type Signal = (typeof signals)[number];
export interface Rule {
  kind: "require" | "forbid" | "order" | "min-count" | "max-count";
  first: Signal;
  second: Signal;
  count?: number | undefined;
}
export interface Draft {
  id: string;
  title: string;
  task: string;
  expected: string;
  category: Exhibit["category"];
  failing: Event[];
  corrected: Event[];
  rules: Rule[];
}

export function makeEvent(type: Event["type"], index: number): Event {
  return {
    id: "event-" + index,
    type,
    order: index,
    actor: "runner",
    description: type.replaceAll("_", " "),
  };
}

export function newDraft(): Draft {
  return {
    id: "GM-1000",
    title: "Missing tool receipt",
    task: "Record the tool response before handing off.",
    expected: "A tool invocation has a recorded response.",
    category: "Tool Reliability",
    failing: [makeEvent("tool_called", 1)],
    corrected: [makeEvent("tool_called", 1), makeEvent("tool_result", 2)],
    rules: [
      { kind: "require", first: "tool_result", second: "completion_claim" },
    ],
  };
}

function selector(signal: Signal) {
  if (signal === "successful result" || signal === "failed result")
    return {
      type: "tool_result" as const,
      where: {
        path: ["output", "outcome"],
        value: signal === "successful result" ? "ok" : "error",
      },
    };
  return { type: signal };
}

export function assembleDraft(draft: Draft): Bundle {
  const title = draft.title.trim();
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const assertions: Assertion[] = draft.rules.map((rule, index) => {
    const id = "rule-" + (index + 1);
    if (rule.kind === "order")
      return {
        id,
        description: rule.first + " before " + rule.second,
        op: "eventOrder",
        before: selector(rule.first),
        after: selector(rule.second),
      };
    if (rule.kind === "min-count" || rule.kind === "max-count") {
      const count = rule.count ?? 1;
      return {
        id,
        description:
          (rule.kind === "min-count" ? "At least " : "At most ") +
          count +
          " matching events",
        op: rule.kind === "min-count" ? "countAtLeast" : "countAtMost",
        event: selector(rule.first),
        count,
      };
    }
    return {
      id,
      description: rule.kind + " " + rule.first,
      op: rule.kind === "require" ? "eventExists" : "eventAbsent",
      event: selector(rule.first),
    };
  });
  const fixture = (mode: "failing" | "corrected") => ({
    schemaVersion: "1.0.0" as const,
    exhibitId: draft.id,
    mode,
    initialState: {},
    finalState: {},
    events: draft[mode].map((event, i) => ({
      ...event,
      id: "event-" + (i + 1),
      order: i + 1,
    })),
  });
  const failing = fixture("failing"),
    corrected = fixture("corrected");
  const bundle = validateBundle({
    failing,
    corrected,
    exhibit: {
      schemaVersion: "1.0.0",
      id: draft.id,
      slug,
      title,
      summary: draft.expected,
      description: draft.task,
      category: draft.category,
      severity: "medium",
      tags: ["builder"],
      sourceType: "synthetic",
      sourceReferences: [],
      sourceLicense: null,
      attribution: "Locally authored regression model.",
      environment: "Local deterministic replay.",
      task: draft.task,
      initialState: {},
      events: failing.events,
      expectedBehavior: draft.expected,
      observedBehavior: "See the failing timeline and its assertion report.",
      failureExplanation:
        "The failing timeline violates the authored contract.",
      mitigation: "Compare the corrected timeline.",
      assertions,
      reproductionType: "deterministic-fixture",
      verificationStatus: "fixture-verified",
      limitations: [
        "The timelines are editable models. Tool receipts alone do not establish task completion.",
      ],
      authors: ["Local author"],
      revision: 1,
    },
  });
  const warnings = scanSensitive(bundle);
  if (warnings.length)
    throw new Error(
      "Review and remove sensitive content: " + warnings.join(", ") + ".",
    );
  if (runAssertions(bundle, failing).status !== "fail")
    throw new Error(
      "The failing timeline passes every rule. Edit the evidence or rules.",
    );
  if (runAssertions(bundle, corrected).status !== "pass")
    throw new Error("The corrected timeline must pass every rule.");
  bundle.exhibit.fingerprint = fingerprintBundle(bundle);
  return bundle;
}

export function suggestRules(events: Event[]): Rule[] {
  const calls = new Set<string>();
  const receipts = new Set<string>();
  let error = false;
  for (const event of events) {
    const data = event.output;
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      typeof data.call !== "string"
    )
      continue;
    if (event.type === "tool_called") calls.add(data.call);
    if (event.type === "tool_result") {
      receipts.add(data.call);
      error ||= data.outcome === "error";
    }
  }
  const rules: Rule[] = [];
  if (error)
    rules.push({
      kind: "forbid",
      first: "failed result",
      second: "completion_claim",
    });
  if (calls.size && !receipts.size)
    rules.push({
      kind: "require",
      first: "tool_result",
      second: "completion_claim",
    });
  if ([...calls].some((call) => receipts.has(call)))
    rules.push({ kind: "order", first: "tool_called", second: "tool_result" });
  return rules;
}
