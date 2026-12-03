# Roadmap

| Milestone             | Outcome                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| Foundation            | Environment, landscape, architecture, workspace                        |
| Core                  | Open JSON contract, validation, fingerprints, evaluator                |
| Exhibits              | Eight paired synthetic cases with targeted checks                      |
| Museum                | Responsive homepage, explorer, and exhibit pages                       |
| Interactivity         | Replay, evidence inspection, lab, data downloads                       |
| Developer toolkit     | CLI, portable packs, public API, and third-party CI example            |
| Open source readiness | Documentation, contribution workflow, licensing, static deploy         |
| Final audit           | Quality gates, package verification, security and accessibility review |

## Next Generation

| Phase | Deliverable | Verification |
| --- | --- | --- |
| Foundation | Homepage with a live regression check, Studio entry point, documentation navigation, retained exhibit links | Browser tests, responsive visual audit, accessibility checks, production metadata |
| Studio | Compare two recorded runs in the browser, then extend the trace explorer and test authoring workflow | Deterministic matching rules, explicit unmatched events, validated local exports |
| Ecosystem | A read-only local MCP server, an IDE integration, Python access to the shared evaluator, and documented trace formats | Protocol and cross-runtime fixtures, offline verification, least-privilege packaging |
| Community | Curated registry with provenance, integration examples, reproducible benchmarks, and contributor documentation | Schema validation, source and license metadata, clearly identified synthetic fixtures |
| Release | Compatibility, accessibility, performance, documentation, and authorized distribution | Clean consumer installs, CI, signed-off release evidence |

v0.2.0 ships the browser and CLI evaluator, local Builder, Codex and Claude Code importers, reusable GitHub Action, and TypeScript, Python, and FastMCP examples. These examples show interoperability. Public downstream usage is tracked separately when evidence is available.
