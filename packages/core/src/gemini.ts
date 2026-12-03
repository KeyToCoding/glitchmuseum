import { parseJson } from "./input.js";
import type { TracePreview } from "./trace.js";

type RecordShape = Record<string, unknown>;
function record(value: unknown): RecordShape {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error("Expected an object.");
  return value as RecordShape;
}

function messages(text: string): unknown[] {
  try {
    const snapshot = record(parseJson(text));
    if (
      typeof snapshot.sessionId === "string" &&
      Array.isArray(snapshot.messages)
    )
      return snapshot.messages;
  } catch {
    // A JSON Lines journal contains multiple JSON values.
  }
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length > 4096)
    throw new Error("Gemini session exceeds the record limit.");
  const [metadata, ...journal] = lines.map((line) => record(parseJson(line)));
  if (typeof metadata?.sessionId !== "string")
    throw new Error("Missing Gemini session metadata.");
  if (
    journal.some(
      (row) =>
        "$patch" in row ||
        "$rewindTo" in row ||
        ("$set" in row && "messages" in record(row.$set)),
    )
  )
    throw new Error(
      "This Gemini journal contains edits. Export a full session snapshot before importing.",
    );
  return journal.filter((row) => !("$set" in row));
}

export function previewGemini(text: string): TracePreview {
  let records: unknown[];
  try {
    records = messages(text);
  } catch {
    throw new Error(
      "Choose a Gemini session snapshot or an append-only JSONL session without edits.",
    );
  }
  if (records.length > 4096)
    throw new Error("Gemini session exceeds the record limit.");
  const events: TracePreview["events"] = [];
  const identifiers = new Set<string>();
  let skippedRecords = 0;
  for (const raw of records) {
    const message = record(raw);
    if (
      message.type !== "gemini" ||
      !Array.isArray(message.toolCalls) ||
      !message.toolCalls.length
    ) {
      skippedRecords++;
      continue;
    }
    for (const item of message.toolCalls) {
      const tool = record(item);
      if (typeof tool.id !== "string" || !tool.id || identifiers.has(tool.id))
        throw new Error("Gemini tool calls require distinct correlation IDs.");
      identifiers.add(tool.id);
      if (events.length + 2 > 256)
        throw new Error("At most 256 tool events can be imported.");
      const call = "call-" + identifiers.size;
      events.push({
        id: "event-" + (events.length + 1),
        order: events.length + 1,
        type: "tool_called",
        actor: "runtime",
        description: "Tool invocation recorded.",
        output: { call },
      });
      const outcome =
        tool.status === "success"
          ? "ok"
          : tool.status === "error" || tool.status === "cancelled"
            ? "error"
            : undefined;
      if (outcome)
        events.push({
          id: "event-" + (events.length + 1),
          order: events.length + 1,
          type: "tool_result",
          actor: "runtime",
          description: "Tool response recorded.",
          output: { call, outcome },
        });
    }
  }
  if (!events.length) throw new Error("No supported Gemini tool events found.");
  return { events, records: records.length, skippedRecords };
}
