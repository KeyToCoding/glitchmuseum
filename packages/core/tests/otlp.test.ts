import { expect, test } from "vitest";
import { exportOtlpTools, importOtlpTools } from "../src/index.js";

const traceId = "0102030405060708090a0b0c0d0e0f10";
const tool = {
  traceId,
  spanId: "1111111111111111",
  startTimeUnixNano: "1735689600000000000",
  endTimeUnixNano: "1735689600500000000",
  attributes: [
    { key: "gen_ai.operation.name", value: { stringValue: "execute_tool" } },
    {
      key: "gen_ai.tool.call.arguments",
      value: { stringValue: "private-value" },
    },
  ],
  status: { code: 2 },
};
const input = (...spans: object[]) => ({
  resourceSpans: [{ scopeSpans: [{ spans }] }],
});

test("OTLP tool evidence preserves exact duration and excludes free-form content", () => {
  const result = importOtlpTools(
    input(tool, { ...tool, spanId: "2222222222222222", attributes: [] }),
    "GM-001",
  );
  expect(result.skippedSpans).toBe(1);
  expect(result.fixture.events[0]).toMatchObject({
    timestamp: "2025-01-01T00:00:00.500Z",
    output: { spanStatus: "error", durationNs: "500000000" },
  });
  expect(JSON.stringify(result)).not.toContain("private-value");
});

test("OTLP requires a selected trace and rejects invalid intervals", () => {
  const other = { ...tool, traceId: "11111111111111111111111111111111" };
  expect(() => importOtlpTools(input(tool, other), "GM-001")).toThrow(
    /trace ID/,
  );
  expect(
    importOtlpTools(input(tool, other), "GM-001", traceId).fixture.events,
  ).toHaveLength(1);
  expect(() =>
    importOtlpTools(input({ ...tool, endTimeUnixNano: "0" }), "GM-001"),
  ).toThrow(/time interval/);
});

test("OTLP picks OpenInference tool spans and rejects duplicate IDs without exporting them", () => {
  const openInference = {
    ...tool,
    attributes: [
      { key: "openinference.span.kind", value: { stringValue: "TOOL" } },
    ],
  };
  const result = importOtlpTools(input(openInference), "GM-001");
  expect(result.fixture.events[0]?.id).toBe("span-1");
  expect(JSON.stringify(result)).not.toContain(tool.spanId);
  expect(() => importOtlpTools(input(tool, openInference), "GM-001")).toThrow(
    /Duplicate tool span IDs/,
  );
});

test("OTLP reconstruction round-trips retained timing and status without original IDs", () => {
  const original = importOtlpTools(input(tool), "GM-001").fixture;
  const reconstructed = exportOtlpTools(original);
  const serialized = JSON.stringify(reconstructed);
  expect(serialized).toContain("glitchmuseum.reconstructed");
  expect(serialized).not.toContain(tool.traceId);
  expect(serialized).not.toContain(tool.spanId);
  expect(importOtlpTools(reconstructed, "GM-001").fixture).toEqual(original);
});
