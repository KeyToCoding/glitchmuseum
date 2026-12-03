# GlitchMuseum v0.3.0

This release adds local workflows for comparing, editing, exchanging and
verifying agent evidence. The GlitchSpec contract remains at schema version
1.0.0. Existing CLI commands, exhibits, portable packs and hash URLs continue
to work.

- **Agent Diff** compares paired recordings, evaluates one contract against
  both, and exports a summary that excludes event payloads.
- **Studio** imports reviewed local evidence, edits count and ordering rules,
  and saves editable projects. Importers cover Claude Code, Codex, Gemini CLI,
  OpenAI Agents SDK, ACP v1, LangChain V2 streams and OTLP JSON tool spans.
- **MCP** adds the local stdio server and a synthetic Chaos Lab. The separate
  FastMCP example exercises an actual tool failure through stdio.
- **Integrations** include a VS Code extension, Python SDK and JUnit output
  from the GitHub Action. The AutoEvals example pairs an offline score with
  the observed evidence verdict.
- **Navigation** adds keyboard search for pages and exhibits.
- **Catalog** adds a validated registry manifest, Benchmark Lab, local run
  history and static case summaries for indexing.

See the [migration guide](MIGRATE-0.3.md), [testing record](PROGRESS.md)
and [local evidence reference](LOCAL-EVIDENCE.md). Existing users can keep
their contract files and change the pinned CLI or Action version.

```sh
npm install --save-dev --save-exact glitchmuseum@0.3.0
npx --no-install glitchmuseum verify GM-001 --fixture corrected
```

[Core](https://www.npmjs.com/package/glitchmuseum-core/v/0.3.0) ·
[Spec](https://www.npmjs.com/package/glitchmuseum-spec/v/0.3.0) ·
[CLI](https://www.npmjs.com/package/glitchmuseum/v/0.3.0) ·
[MCP](https://www.npmjs.com/package/glitchmuseum-mcp/v/0.3.0)
