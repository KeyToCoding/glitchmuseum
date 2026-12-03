# Turn local traces into regression tests

Open **Builder** from the museum navigation. Pick a trace format and select a local JSONL file. Review the projected events, uncheck any event you want omitted, then confirm the review. Download an observed fixture if you want to test an existing bundle. To author a case, put the reviewed events in the failing or corrected timeline, edit the other timeline and add or change rules. Validate and review the complete bundle before downloading it. The catalog export also produces the three files expected under the exhibit directory.

| Format | Records used | Evidence retained |
| --- | --- | --- |
| Claude Code stream-json and compatible session records | Assistant `tool_use` and user `tool_result` blocks | Anonymous correlation and the documented error flag |
| Codex exec --json | `item.started` and `item.completed` for `command_execution` | Anonymous correlation and known exit outcome |
| Codex session JSONL | `response_item` wrappers for `function_call` and `function_call_output` | Anonymous correlation. An output alone has unknown success status. |

Compatibility was checked against the Claude Agent SDK 0.3.334 declarations and the pinned Codex source below. [Claude SDK package](https://www.npmjs.com/package/@anthropic-ai/claude-agent-sdk/v/0.3.334) · [Codex events](https://github.com/openai/codex/blob/55c21d760bc85e60726822af8be1303d55dabf37/sdk/typescript/src/events.ts) · [Codex rollout fixture producer](https://github.com/openai/codex/blob/55c21d760bc85e60726822af8be1303d55dabf37/codex-rs/app-server/tests/common/rollout.rs)

Sample inputs in [examples/traces](../examples/traces) are authored compatibility fixtures. Files are limited to 1 MiB, 4,096 records and 256 retained events. Malformed input stops with a line number. Unsupported record types are skipped. The projection drops every free-form input field, including prompts, commands, results, original identifiers, paths and timestamps. The builder checks manually authored text for common credential and email patterns. Review the complete export for sensitive facts and permission to share. Tool errors can be expected and missing receipts can reflect gaps in capture. Suggested rules are editable hypotheses. A case must produce a failing and a passing verdict with the shared evaluator.

The trace remains in browser memory. The builder has no upload endpoint and runs no instructions from input. These minimized cases model evidence and use synthetic classification.
