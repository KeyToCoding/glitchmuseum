# Progress

## 0.1.0 MVP · 2026-12-02

| Area | Completed work | Main files |
| --- | --- | --- |
| Foundation | Initialized Git on `main`, researched the landscape, and fixed the LTS baseline | `AGENTS.md`, `docs/LANDSCAPE.md`, `package.json`, `package-lock.json` |
| Core | Strict GlitchSpec parsing, canonical SHA-256, 10 operators, and repeatable JSON reports | `packages/core/`, `packages/spec/`, `scripts/schema.mjs` |
| Catalog | Eight synthetic pairs checked against the exact intended failing conditions, and four reusable packs | `exhibits/`, `packs/`, `scripts/validate.mjs` |
| Museum | Responsive homepage, filterable collection, direct routes, interactive replay, local lab, and downloads | `apps/web/`, `docs/assets/` |
| Integration | CLI and API, verified package tarballs, independent consumer, and external CI workflow example | `packages/cli/`, `examples/` |
| Open source | Contribution and maintainer guides, licensure, publication preparation, and Pages workflow | `README.md`, `LICENSE`, `NOTICE`, `.github/`, `docs/` |

Decisions include Node 24 as the supported baseline with Node 26 also supported, hash routing and relative assets for Pages, Apache-2.0 for software and schema files, and CC BY 4.0 for original exhibits and documentation. Fingerprints cover both paired fixtures and all present exhibit content except the fingerprint itself. The web build self-hosts fonts and bundles the same validator and evaluator as the CLI.

## Executed checks

- On Windows and Node 26.13.1, `npm run check` passed lint, strict type checking, 23 Vitest tests, the production build, validation of eight paired exhibits and four packs, and eight Playwright tests in Chrome. The browser checks covered desktop and emulated mobile, including touch and keyboard replay, hash links under a Pages-style subpath, downloads, and same-origin assets.
- In a clean temporary Windows copy on Node 24.23.0, installed the lockfile and passed the full quality gate. The development smoke test uncovered a missing npm argument separator. After correcting the port forwarding, the clean quick start loaded the homepage in Chrome, opened the lab, and produced the expected failing report.
- `npm pack -w glitchmuseum-core -w glitchmuseum-spec -w glitchmuseum` generated all three archives. An independent temporary install used the resulting tarballs and resolved the schema export. The consumer example produced exit codes 0 and 1 for the healthy and regressed evidence. The packaged CLI verified a pack and returned exit code 1 for the expected failing exhibit.
- `npm audit --json` reported zero known dependency vulnerabilities. The public file scan found zero matching credential patterns. Catalog validation also scanned exhibit data for possible credentials and email addresses. Sanitization still requires source review.
- Reviewed actual browser captures of the desktop and mobile homepage and the lab. Shortened the autonomous artwork animation and retained reduced-motion support.

## Open checks and next task

The GitHub workflow has not run on GitHub because no remote has been created. The Linux and macOS matrix and the live Pages URL require that first run. There is no public npm release or verified downstream adoption.

Next task: create the public repository, run CI and Pages, verify direct exhibit links, then publish the locally tested packages and start documenting downstream usage.

## Public launch preparation · 2026-12-02

- Reran the baseline, reviewed the repository and repeated the browser and distribution checks. The audit fixed a production font policy error, keyboard and heading issues, and direct API validation of non-JSON array properties.
- Added a direct Lab bundle download, matching browser and API reports, a standalone schema asset, and a Pages deployment verification job. Added a public tutorial, contributor instructions and draft release notes.
- Latest complete gate: 24 Vitest and 10 Playwright tests passed. Rechecked eight routes at both desktop and mobile widths using axe-core. Inspected and installed all three local tarballs in an independent project. Verified runtime behavior with Node 24.23.0 and 26.13.1.
- Prepared the material for launch and an evidence-based shortlist of possible downstream projects. Public repository, Pages, and registry checks remain pending. [Launch audit](LAUNCH-AUDIT.md)
- Rechecked all 126 staged paths and scanned staged text for credential patterns, personal account identifiers, local user paths, and contact addresses. The only email string was synthetic. The private dossier was ignored and there were no reachable commits before the initial release. All three prepared archives contained their license and notice files.
