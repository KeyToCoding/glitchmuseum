import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compareFixtures, parseJson, validateFixture } from "../src/index.js";

function fixture(mode: "failing" | "corrected") {
  return validateFixture(
    parseJson(
      readFileSync(
        new URL(`../../../exhibits/GM-001/${mode}.json`, import.meta.url),
        "utf8",
      ),
    ),
  );
}

describe("compareFixtures", () => {
  it("finds missing receipts and ignores position shifts caused by additions", () => {
    const report = compareFixtures(fixture("failing"), fixture("corrected"));
    expect(report.initialStateChanged).toBe(false);
    expect(report.finalStateChanged).toBe(true);
    expect(
      report.events
        .filter((event) => event.status === "added")
        .map((event) => event.after?.id),
    ).toEqual(["start", "finish"]);
    expect(
      report.events.find((event) => event.after?.id === "complete")
        ?.orderChanged,
    ).toBe(false);
    expect(
      compareFixtures(fixture("corrected"), fixture("failing"))
        .events.filter((event) => event.status === "removed")
        .map((event) => event.before?.id),
    ).toEqual(["start", "finish"]);
  });

  it("reports order changes among shared events and compares payloads canonically", () => {
    const original = fixture("corrected");
    const events = original.events.slice();
    const [first, second] = events;
    events[0] = { ...second!, order: 1 };
    events[1] = { ...first!, order: 2 };
    const finish = events.findIndex(({ id }) => id === "finish");
    events[finish] = {
      ...events[finish]!,
      output: { testsPassed: 6, exitCode: 0 },
    };
    const report = compareFixtures(original, { ...original, events });
    expect(
      report.events
        .filter(({ orderChanged }) => orderChanged)
        .map((event) => event.after?.id),
    ).toEqual([second?.id, first?.id]);
    expect(
      report.events.find((event) => event.after?.id === "finish")
        ?.changedFields,
    ).toEqual([]);
  });

  it("keeps conflicting event types separate and detects changed tool output", () => {
    const original = fixture("corrected");
    const events = original.events.map((event) => {
      if (event.id === "finish") return { ...event, output: { exitCode: 1 } };
      if (event.id === "start") return { ...event, type: "tool_called" };
      return event;
    });
    const report = compareFixtures(original, { ...original, events });
    expect(
      report.events
        .filter((item) => (item.before ?? item.after)?.id === "start")
        .map(({ status }) => status),
    ).toEqual(["added", "removed"]);
    expect(
      report.events.find((event) => event.after?.id === "finish")
        ?.changedFields,
    ).toEqual(["output"]);
  });

  it("rejects malformed, duplicate, and unrelated fixtures", () => {
    const original = fixture("failing");
    expect(() => compareFixtures(original, {})).toThrow();
    expect(() =>
      compareFixtures(original, { ...original, exhibitId: "GM-002" }),
    ).toThrow(/same exhibit ID/);
    const duplicate = [...original.events, { ...original.events[0], order: 5 }];
    expect(() =>
      compareFixtures(original, { ...original, events: duplicate }),
    ).toThrow(/unique IDs/);
  });
});

it("reports relative time for stable matches and leaves generated positions unpaired", () => {
  const bundle = fixture("corrected");
  const events = bundle.events.map((event, index) => ({
    ...event,
    timestamp: new Date(5000 + index * 100).toISOString(),
  }));
  const shifted = events.map((event, index) => ({
    ...event,
    timestamp: new Date(25000 + index * 300).toISOString(),
  }));
  const timed = compareFixtures(
    { ...bundle, events },
    { ...bundle, events: shifted },
  );
  expect(timed.events[1]?.elapsedDeltaMs).toBe(200);
  const local = {
    ...bundle,
    events: events.map((event, index) => ({
      ...event,
      actor: "runtime",
      id: "event-" + (index + 1),
    })),
  };
  const positional = compareFixtures(local, local);
  expect(positional.events).toHaveLength(local.events.length * 2);
  expect(
    positional.events.every(({ status }) => status.startsWith("unpaired")),
  ).toBe(true);
});
