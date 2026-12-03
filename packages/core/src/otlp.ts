import { z } from "zod";
import { digestJson } from "./fingerprint.js";
import { guardJson } from "./input.js";
import { schemaVersion } from "./schema.js";
import { validateFixture } from "./validate.js";

const traceId = z
  .string()
  .regex(/^[a-f0-9]{32}$/i)
  .refine((value) => !/^0+$/.test(value));
const spanId = z
  .string()
  .regex(/^[a-f0-9]{16}$/i)
  .refine((value) => !/^0+$/.test(value));
const nanos = z
  .string()
  .regex(/^[0-9]{1,20}$/)
  .transform(BigInt);
const span = z.object({
  traceId,
  spanId,
  startTimeUnixNano: nanos,
  endTimeUnixNano: nanos,
  attributes: z
    .array(
      z.object({
        key: z.string(),
        value: z.object({ stringValue: z.string().optional() }),
      }),
    )
    .optional(),
  status: z
    .object({
      code: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
    })
    .optional(),
});
const envelope = z.object({
  resourceSpans: z.array(
    z.object({
      scopeSpans: z.array(z.object({ spans: z.array(span) })).optional(),
    }),
  ),
});

/** Convert completed GenAI tool spans from an OTLP/HTTP JSON export to evidence. */
export function importOtlpTools(
  input: unknown,
  exhibitId: string,
  selectedTrace?: string,
) {
  guardJson(input);
  const parsed = envelope.safeParse(input);
  if (!parsed.success)
    throw new Error(
      "Expected an OTLP JSON trace export with valid span IDs, timestamps, and status codes.",
    );
  const spans = parsed.data.resourceSpans.flatMap((resource) =>
    (resource.scopeSpans ?? []).flatMap((scope) => scope.spans),
  );
  const traceIds = new Set(spans.map((record) => record.traceId.toLowerCase()));
  const selected =
    selectedTrace === undefined
      ? undefined
      : traceId.parse(selectedTrace).toLowerCase();
  if (selected === undefined && traceIds.size !== 1)
    throw new Error(
      "Select an explicit trace ID when the export contains multiple traces.",
    );
  if (selected && !traceIds.has(selected))
    throw new Error("The requested trace ID is absent.");
  const relevant = spans.filter(
    (record) => !selected || record.traceId.toLowerCase() === selected,
  );
  const tools = relevant.filter((record) =>
    record.attributes?.some(
      (attribute) =>
        (attribute.key === "gen_ai.operation.name" &&
          attribute.value.stringValue === "execute_tool") ||
        (attribute.key === "openinference.span.kind" &&
          attribute.value.stringValue === "TOOL"),
    ),
  );
  if (tools.length === 0 || tools.length > 256)
    throw new Error(
      "Expected between 1 and 256 completed tool spans in the selected trace.",
    );
  for (const record of tools) {
    if (
      record.startTimeUnixNano === 0n ||
      record.endTimeUnixNano < record.startTimeUnixNano ||
      record.endTimeUnixNano > 18446744073709551615n
    )
      throw new Error("Tool span contains an invalid time interval.");
  }
  if (
    new Set(tools.map((record) => record.spanId.toLowerCase())).size !==
    tools.length
  )
    throw new Error("Duplicate tool span IDs in the selected trace.");
  tools.sort((a, b) =>
    a.endTimeUnixNano < b.endTimeUnixNano
      ? -1
      : a.endTimeUnixNano > b.endTimeUnixNano
        ? 1
        : a.spanId.toLowerCase().localeCompare(b.spanId.toLowerCase(), "en"),
  );
  const events = tools.map((record, index) => ({
    id: "span-" + (index + 1),
    type: "tool_result",
    order: index + 1,
    actor: "telemetry",
    description: "Recorded tool span completed",
    timestamp: new Date(
      Number(record.endTimeUnixNano / 1000000n),
    ).toISOString(),
    output: {
      spanStatus:
        record.status?.code === 2
          ? "error"
          : record.status?.code === 1
            ? "ok"
            : "unset",
      durationNs: String(record.endTimeUnixNano - record.startTimeUnixNano),
    },
  }));
  return {
    fixture: validateFixture({
      schemaVersion,
      exhibitId,
      mode: "observed",
      initialState: {},
      events,
      finalState: {},
    }),
    skippedSpans: relevant.length - tools.length,
  };
}

const recordedToolStatus = z.strictObject({
  spanStatus: z.enum(["ok", "error", "unset"]),
  durationNs: nanos,
});

/** Reconstruct only explicit OpenTelemetry tool evidence, using new identifiers. */
export function exportOtlpTools(input: unknown) {
  const fixture = validateFixture(input);
  if (fixture.mode !== "observed")
    throw new Error("Export from an observed fixture.");
  const endTimes = [];
  for (const event of fixture.events) {
    if (event.type !== "tool_result" || !event.timestamp) continue;
    const captured = recordedToolStatus.safeParse(event.output);
    if (!captured.success) continue;
    const end = BigInt(Date.parse(event.timestamp)) * 1000000n;
    const start = end - captured.data.durationNs;
    if (start <= 0n || end > 18446744073709551615n)
      throw new Error(
        "Tool evidence cannot be represented as an OTLP time interval.",
      );
    endTimes.push({
      startTimeUnixNano: String(start),
      endTimeUnixNano: String(end),
      status: { code: { unset: 0, ok: 1, error: 2 }[captured.data.spanStatus] },
    });
  }
  if (!endTimes.length)
    throw new Error(
      "No observed tool event has the required telemetry fields.",
    );
  const id = digestJson([fixture.exhibitId, endTimes]).slice(7, 39);
  const spans = endTimes.map((timing, index) => ({
    ...timing,
    traceId: id,
    spanId: String(index + 1).padStart(16, "0"),
    name: "Reconstructed tool span",
    attributes: [
      { key: "gen_ai.operation.name", value: { stringValue: "execute_tool" } },
      { key: "glitchmuseum.reconstructed", value: { boolValue: true } },
    ],
  }));
  return {
    resourceSpans: [
      {
        scopeSpans: [{ scope: { name: "glitchmuseum.reconstructed" }, spans }],
      },
    ],
  };
}
