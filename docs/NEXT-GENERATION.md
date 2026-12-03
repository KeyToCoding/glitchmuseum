# Next Generation release candidate

This document tracks features tested in the development checkout.

- Compare two recordings and apply one contract to both in Agent Diff.
- Import local evidence in Studio and save or reopen editable project files.
- Inspect synthetic MCP failure scenarios and export their paired regression
  fixtures. The separate FastMCP example exercises an actual local tool error.
- Search the fixture registry, download its machine-readable manifest, or
  measure local catalog checks in Benchmark Lab.
- Run a local MCP stdio server with the official SDK, verify from the VS Code
  candidate, or embed the shared evaluator through the Python SDK.
- Import OTLP/HTTP JSON tool spans and Gemini CLI recordings. Review the
  supported formats and retained fields before exporting data.
- Use the Action's generated JUnit report and job summary to inspect CI checks.

See the [local evidence guide](LOCAL-EVIDENCE.md), [MCP configuration](../packages/mcp-server/README.md),
[VS Code installation](../packages/vscode/README.md), and [Python SDK](../sdk/python/README.md).

The release gate includes the hosted OS matrix, coordinated package versions,
tarball and license inspection, and the published site smoke test. Run the
local checks documented in [Progress](PROGRESS.md) before creating a release.

## Adoption pilots

- [FastMCP](../examples/mcp/) exercises a real tool failure over local MCP stdio.
- [AutoEvals](../examples/autoevals/) checks a deterministic output score and an
  observed receipt separately, using the existing evidence producer.
- [ACP v1](LOCAL-EVIDENCE.md#additional-local-jsonl-formats) documents how
  to convert recorded tool notifications into evidence. The checked-in sample
  is protocol-based synthetic data.
