# Local evidence workflows

Build the checkout with `npm ci` and `npm run build`. Use the compiled CLI
through `npm run cli --` during development. Run the CLI without arguments
for the available commands.

## OpenTelemetry and OpenInference

The OTLP adapter reads the JSON representation of an OTLP/HTTP trace export.
It retains a completed tool span tagged as `gen_ai.operation.name=execute_tool`
or `openinference.span.kind=TOOL`. Completion order comes from end
timestamps, with span IDs used only to break ties and reject duplicates.
The resulting evidence retains completion time, elapsed nanoseconds and
the status recorded by the span. It omits original IDs, attributes, links,
resource metadata, tool names and payloads. An unset status stays unset.
The order of completions does not establish tool invocation order.

Use the same exhibit ID for the contract and the generated observed fixture.
For an export containing multiple traces, select the intended trace with
`--trace-id`. Review the retained timestamps before sharing. See the [OTLP
specification](https://opentelemetry.io/docs/specs/otlp/) and
[OpenInference span kinds](https://arize-ai.github.io/openinference/spec/general/span-kinds.html).

## Gemini CLI

Select Gemini CLI in Studio or use the `gemini-cli` trace format with the
CLI. The importer supports the `ConversationRecord` JSON snapshot and
append-only JSONL journals with a session header and message records.
Journals with patch, rewind or message-replacement operations require the
original client to reconstruct the session first. The importer keeps
tool calls and recorded outcomes with newly assigned IDs and drops
prompts, tool names, argument values and raw results. See the
[Gemini CLI recording types](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/services/chatRecordingTypes.ts).

## Compare and benchmark

Compare two GlitchSpec fixtures associated with one exhibit ID. Supply a
contract to evaluate both fixtures with the same rules. The summary records
event types, field names, relative order and assertion outcomes. Review IDs
before sharing a summary from a contract you did not author.

The benchmark reruns repository fixtures with the deterministic evaluator
and checks that the original evidence fails and the correction passes.
Timings describe the local machine and fixture set. They do not measure
an agent or rank AI models.

## Studio projects

Open or download a Studio project to continue editing a draft later.
The project includes editable text, rules and reviewed timeline events.
It omits raw imports and edit history. Store it privately. Use Undo and Redo
to revisit recent edits in the current tab.

## Catalog and CI

Run `npm run cli -- registry --json` to obtain the validated registry
manifest. A production web build also emits `registry.json` and, with
`VITE_SITE_URL` configured, adds one crawlable case summary per exhibit to
the sitemap. Each case summary links to the existing interactive route.

Run `npm run cli -- benchmark --json` or open Benchmark Lab in the
developer portal. For CI integration and the JUnit output, see the
[GitHub Action guide](GITHUB-ACTION.md).

### Reconstruct a portable OTLP fixture

```sh
npm run --silent cli -- import-otlp examples/traces/otlp-tool.json GM-005 > observed.json
npm run --silent cli -- export-otlp observed.json > reconstructed-otlp.json
```

Reconstruction requires an observed fixture with explicit `spanStatus`,
`durationNs` and completion time for each exported tool event. The OTLP
output has newly assigned IDs and a `glitchmuseum.reconstructed` marker.
The timestamp uses the milliseconds retained in GlitchSpec. Review the
timestamp and elapsed time before sharing the export.

## Additional local JSONL formats

- `openai-agents` reads one OpenAI Agents SDK trace as line-delimited export
  records. It retains completed function spans and records an error flag
  only when the SDK supplies an error. The fixture was generated using SDK
  0.26.2 and [a local producer](../examples/traces/emit_agents_sdk.py) with
  the default exporters removed. Inputs, error text, output, timestamps and
  original identifiers are discarded. See the [SDK tracing reference](https://openai.github.io/openai-agents-python/tracing/).
- `acp-v1` reads JSON-RPC records for one Agent Client Protocol session. It
  retains tool notifications and explicit completed or failed statuses.
  The checked-in sample is synthetic and follows
  [ACP v1 tool calls](https://agentclientprotocol.com/protocol/v1/tool-calls).
- `langchain-v2` reads one run's line-delimited V2 StreamEvents, retaining
  tool start and end records. It correlates them by anonymous run numbers
  and drops data, names and metadata. An end event records completion
  with an unknown outcome. The included fixture was captured offline with
  LangGraph 1.2.25 and LangChain Core 1.6.6 using the
  [local producer](../examples/traces/emit_langgraph.py). Use the same format with producers that
  expose these events. See the [LangChain reference](https://reference.langchain.com/python/langchain-core/runnables/base/Runnable/astream_events).

Use `npm run --silent cli -- import-trace <format> <recording.jsonl> GM-005`
to create an observed fixture, or open the file in Studio to review
what will be retained. Each file should contain one recording.
