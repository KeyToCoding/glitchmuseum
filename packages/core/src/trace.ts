import { previewGemini } from "./gemini.js";
import { maxJsonBytes, parseJson } from "./input.js";
import type { Event } from "./schema.js";

export const traceFormats = [
  "claude-code",
  "codex-exec",
  "codex-session",
  "gemini-cli",
  "openai-agents",
  "acp-v1",
  "langchain-v2",
] as const;
export type TraceFormat = (typeof traceFormats)[number];
export function isTraceFormat(value: unknown): value is TraceFormat {
  return traceFormats.some((format) => format === value);
}
export interface TracePreview {
  events: Event[];
  skippedRecords: number;
  records: number;
}

function object(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

// Only event structure, anonymous correlation and explicit result status survive.
export function importTrace(text: string, format: TraceFormat): TracePreview {
  if (
    text.length > maxJsonBytes ||
    new TextEncoder().encode(text).length > maxJsonBytes
  )
    throw new Error("Choose a JSON or JSONL file of at most 1 MiB.");
  if (format === "gemini-cli") return previewGemini(text);
  const events: Event[] = [];
  const calls = new Map<string, number>();
  let records = 0;
  let captureId: string | undefined;
  const agentsSpans = new Set<string>();
  let skippedRecords = 0;
  function add(
    type: "tool_called" | "tool_result",
    id: unknown,
    outcome?: "ok" | "error",
  ) {
    if (typeof id !== "string" || !id.length)
      throw new Error("Missing tool correlation identifier.");
    if (events.length >= 256)
      throw new Error("At most 256 tool events can be imported.");
    let call = calls.get(id);
    if (call === undefined) {
      call = calls.size + 1;
      calls.set(id, call);
    }
    const order = events.length + 1;
    events.push({
      id: "event-" + order,
      order,
      type,
      actor: "runtime",
      description:
        type === "tool_called"
          ? "Tool invocation recorded."
          : "Tool response recorded.",
      output: { call: "call-" + call, ...(outcome && { outcome }) },
    });
  }
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    if (++records > 4096)
      throw new Error("At most 4096 records can be imported.");
    try {
      const row = object(parseJson(raw));
      const prior = events.length;
      if (format === "openai-agents") {
        if (row.object !== "trace" && row.object !== "trace.span")
          throw new Error("Expected an SDK export record.");
        if (row.object === "trace.span") {
          if (typeof row.trace_id !== "string" || !row.trace_id.length)
            throw new Error("Missing trace ID.");
          if (captureId && captureId !== row.trace_id)
            throw new Error("Select one recording.");
          captureId = row.trace_id;
          if (
            object(row.span_data).type === "function" &&
            row.ended_at !== null
          ) {
            if (
              typeof row.id !== "string" ||
              agentsSpans.has(row.id) ||
              typeof row.started_at !== "string" ||
              typeof row.ended_at !== "string" ||
              !Number.isFinite(Date.parse(row.started_at)) ||
              !Number.isFinite(Date.parse(row.ended_at)) ||
              Date.parse(row.ended_at) < Date.parse(row.started_at) ||
              (row.error !== null &&
                typeof object(row.error).message !== "string")
            )
              throw new Error("Invalid completed function span.");
            agentsSpans.add(row.id);
            add(
              "tool_result",
              row.id,
              row.error === null ? undefined : "error",
            );
          }
        }
      } else if (format === "acp-v1") {
        if (row.jsonrpc !== "2.0")
          throw new Error("Expected an ACP JSON-RPC record.");
        if (row.method === "session/update" && !Object.hasOwn(row, "id")) {
          const params = object(row.params);
          if (typeof params.sessionId !== "string" || !params.sessionId.length)
            throw new Error("Missing session ID.");
          if (captureId && captureId !== params.sessionId)
            throw new Error("Select one recording.");
          captureId = params.sessionId;
          const update = object(params.update);
          if (
            update.sessionUpdate === "tool_call" ||
            update.sessionUpdate === "tool_call_update"
          ) {
            if (update.sessionUpdate === "tool_call")
              add("tool_called", update.toolCallId);
            if (update.status === "completed" || update.status === "failed")
              add(
                "tool_result",
                update.toolCallId,
                update.status === "failed" ? "error" : "ok",
              );
          }
        }
      } else if (format === "langchain-v2") {
        if (
          typeof row.event !== "string" ||
          typeof row.run_id !== "string" ||
          !row.run_id.length ||
          !Array.isArray(row.parent_ids) ||
          row.parent_ids.some(
            (parent) => typeof parent !== "string" || !parent.length,
          )
        )
          throw new Error("Expected a V2 StreamEvent.");
        const root = row.parent_ids[0] ?? row.run_id;
        if (captureId && captureId !== root)
          throw new Error("Select one recording.");
        captureId = root;
        if (row.event === "on_tool_start") add("tool_called", row.run_id);
        if (row.event === "on_tool_end") add("tool_result", row.run_id);
      } else if (typeof row.type !== "string") {
        throw new Error("Expected a typed JSON object.");
      } else if (format === "claude-code") {
        const message = object(row.message);
        if (
          (row.type === "assistant" || row.type === "user") &&
          Array.isArray(message.content)
        ) {
          for (const rawBlock of message.content) {
            const block = object(rawBlock);
            if (row.type === "assistant" && block.type === "tool_use")
              add("tool_called", block.id);
            if (row.type === "user" && block.type === "tool_result") {
              if (
                block.is_error !== undefined &&
                typeof block.is_error !== "boolean"
              )
                throw new Error("Invalid tool result flag.");
              add(
                "tool_result",
                block.tool_use_id,
                block.is_error === true ? "error" : "ok",
              );
            }
          }
        }
      } else if (format === "codex-exec") {
        const item = object(row.item);
        if (item.type === "command_execution") {
          if (row.type === "item.started") add("tool_called", item.id);
          if (row.type === "item.completed") {
            if (item.exit_code != null && !Number.isInteger(item.exit_code))
              throw new Error("Invalid command exit code.");
            const outcome =
              item.status === "failed" ||
              (typeof item.exit_code === "number" && item.exit_code !== 0)
                ? "error"
                : item.exit_code === 0
                  ? "ok"
                  : undefined;
            add("tool_result", item.id, outcome);
          }
        }
      } else if (format === "codex-session" && row.type === "response_item") {
        const payload = object(row.payload);
        if (payload.type === "function_call")
          add("tool_called", payload.call_id);
        if (payload.type === "function_call_output")
          add("tool_result", payload.call_id);
      }
      if (events.length === prior) skippedRecords++;
    } catch {
      // Parser and validator messages can contain input fragments. Keep errors structural.
      if (events.length >= 256)
        throw new Error("At most 256 tool events can be imported.");
      throw new Error("Invalid trace record on line " + (index + 1) + ".");
    }
  }
  if (!events.length)
    throw new Error("No supported tool events found for the selected format.");
  return { events, records, skippedRecords };
}
