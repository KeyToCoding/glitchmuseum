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
