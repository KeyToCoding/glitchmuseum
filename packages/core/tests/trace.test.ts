import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { importTrace, maxJsonBytes, validateFixture } from "../src/index.js";
import type { TraceFormat } from "../src/index.js";
function sample(name: TraceFormat) {
  return readFileSync(
    new URL("../../../examples/traces/" + name + ".jsonl", import.meta.url),
    "utf8",
  );
}
describe("local structural trace import", () => {
  it.each(["claude-code", "codex-exec", "codex-session"] as const)(
    "projects %s into anonymous observed events",
    (format) => {
      const preview = importTrace(sample(format), format);
      expect(preview.events.map((e) => e.type)).toEqual([
        "tool_called",
        "tool_result",
      ]);
      expect(preview.events.map((e) => e.output)).toEqual([
        { call: "call-1" },
        {
          call: "call-1",
          ...(format === "codex-session" ? {} : { outcome: "error" }),
        },
      ]);
      expect(JSON.stringify(preview)).not.toMatch(
        /private-marker|sample-call|example-tool|item_0/,
      );
      validateFixture({
        schemaVersion: "1.0.0",
        exhibitId: "GM-1000",
        mode: "observed",
        initialState: {},
        finalState: {},
        events: preview.events,
      });
    },
  );
  it("counts omitted records and ignores embedded commands and file references", () => {
    const result = importTrace(sample("codex-exec"), "codex-exec");
    expect([result.records, result.skippedRecords]).toEqual([3, 1]);
    expect(
      importTrace(
        sample("codex-session").replace("private-marker", "separate-id"),
        "codex-session",
      ).events[1]?.output,
    ).toEqual({ call: "call-2" });
  });
  it("rejects malformed, oversized, unrecognized and overlong traces without exposing input", () => {
    expect(() =>
      importTrace('{"type":"user"}\nprivate-marker', "claude-code"),
    ).toThrow("line 2");
    expect(() =>
      importTrace("x".repeat(maxJsonBytes + 1), "codex-exec"),
    ).toThrow("1 MiB");
    expect(() => importTrace('{"type":"unknown"}', "codex-exec")).toThrow(
      "No supported",
    );
    expect(() =>
      importTrace(
        Array(257).fill(sample("claude-code").split("\n")[0]).join("\n"),
        "claude-code",
      ),
    ).toThrow("256");
    expect(() =>
      importTrace('{"type":"user"}\n'.repeat(4097), "claude-code"),
    ).toThrow("4096");
  });
  it("keeps an unknown command outcome unknown and rejects invalid flags", () => {
    const record = (item: object) =>
      JSON.stringify({
        type: "item.completed",
        item: { type: "command_execution", id: "a", ...item },
      });
    expect(
      importTrace(record({ status: "completed" }), "codex-exec").events[0]
        ?.output,
    ).toEqual({ call: "call-1" });
    expect(
      importTrace(record({ status: "completed", exit_code: 0 }), "codex-exec")
        .events[0]?.output,
    ).toEqual({ call: "call-1", outcome: "ok" });
    expect(() =>
      importTrace(record({ exit_code: "private-marker" }), "codex-exec"),
    ).toThrow("line 1");
  });
});
