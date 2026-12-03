# Testing

```sh
npm ci
npx playwright install chromium
npm run check
```

Vitest covers GlitchSpec validation, canonical JSON, reports, pack selection, the eight exact failure sets and their corrected passes, and CLI exit codes and file boundaries. Playwright checks the production site under a subpath at desktop and mobile widths. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Google Chrome, or omit it to use Playwright Chromium.

`npm run validate:exhibits` requires compiled core output. It checks catalog structure, checksums, paired outcomes, pack membership, and schema freshness. It also checks for some credential and email patterns. These heuristics complement manual review.

`npm run test:e2e` requires a production build. Set `GM_SCREENSHOTS=1` to update the README captures during Playwright runs. See [progress](PROGRESS.md) for the executed checks and platform coverage.

Next Generation tests also cover stable versus positional event matching,
local trace adapters, telemetry reconstruction, isolated MCP requests,
Studio project reload, benchmark verdicts, and catalog manifest validation.
See the [local evidence guide](LOCAL-EVIDENCE.md) for executable examples.
Run the independent [FastMCP](../examples/mcp/) and [AutoEvals](../examples/autoevals/)
examples in their own directories using their lockfiles.
