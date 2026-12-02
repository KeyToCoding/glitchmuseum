# Testing

```sh
npm ci
npx playwright install chromium
npm run check
```

Vitest covers GlitchSpec validation, canonical JSON, reports, pack selection, the eight exact failure sets and their corrected passes, and CLI exit codes and file boundaries. Playwright checks the production site under a subpath at desktop and mobile widths. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Google Chrome, or omit it to use Playwright Chromium.

`npm run validate:exhibits` requires compiled core output. It checks catalog structure, checksums, paired outcomes, pack membership, and schema freshness. It also checks for some credential and email patterns. These heuristics complement manual review.

`npm run test:e2e` requires a production build. Set `GM_SCREENSHOTS=1` to update the README captures during Playwright runs. See [progress](PROGRESS.md) for the executed checks and platform coverage.
