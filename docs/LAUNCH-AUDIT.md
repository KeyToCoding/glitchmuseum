# v0.1.0 launch audit

Reviewed 2026-12-02 on Windows. The audit started from the existing repository and repeated its test suite before making changes.

## Findings and fixes

| Finding | Resolution |
| --- | --- |
| A small inlined WOFF2 was blocked by the site's production content security policy. The original smoke tests detected runtime exceptions but missed console errors. | Assets are emitted as local files. The policy still restricts fonts to the current origin. The production smoke test now fails on console errors and asset failures. |
| Heading levels skipped in the explorer and standalone lab. Scrollable evidence or wide command examples could be hard to navigate by keyboard. | Explorer cards use the correct heading level. The comparison uses descriptive labels and keyboard-focusable scrolling. Code samples wrap to the available width. |
| A direct JavaScript API caller could provide an array with non-JSON properties or a nonstandard prototype. | The JSON guard now checks the prototype and indexed property shape and rejects symbols. A regression test covers direct API inputs. Parsed JSON arrays remain supported. |
| The Lab exposed a report download but sent users elsewhere for the reusable test. The browser included the schema in the initial JavaScript. | The Lab exports the original fingerprinted contract directly. The specification downloads JSON as a separate asset. The main JS went from 447.09 kB to 433.62 kB before compression (131.54 to 129.97 kB gzip). |
| Local site checks could not be reused against a deployed URL. | The Playwright suite accepts an explicit HTTPS site root. The Pages workflow schedules that same suite after deployment. A first push can build the site without publishing it. |

## Verified behavior

- All eight exhibits are labeled synthetic. Each failing fixture fails for the checks declared by that case. The corrected fixtures pass and all four packs validate. The museum reports actual evaluator output over the supplied data. Results depend on the quality of the evidence emitted by the caller.
- `npm run check` passed lint, strict type checking, 24 Vitest tests, the production build, catalog validation and 10 Playwright tests. The browser checks covered a Pages-style subpath, direct exhibit links, downloads, the replay, search and filters, and desktop and emulated mobile interactions. A downloaded browser verdict matched the core API's complete report.
- Chrome and axe-core checked eight routes at desktop and 360 px mobile widths. The rerun found zero violations in the selected WCAG and best-practice rules, zero console errors, and no document-width overflow in those checks. This is limited automated coverage rather than a full accessibility conformance audit.
- All three release tarballs were inspected against their expected contents. The Core shipped public types, Spec carried five schemas, and CLI carried its executable and catalog. All included license and notice files. A separate consumer installed the tarballs, imported the API and schema, and exercised the CLI entrypoint on Node 24.23.0 and 26.13.1. CLI and API reports matched and the intentional consumer regression returned exit code 1.
- `npm audit` reported zero known dependency vulnerabilities. `actionlint` validated the CI workflow, Pages workflow, and consumer example. The local browser build loaded first-party assets only. Software and schemas include Apache-2.0, original content uses CC BY 4.0, and the site includes third-party notices for bundled assets and code.

## Publication checks

The release still requires a public repository destination and authorization. The Git index and reachable history had no founder-only files. The initial local branch had no commits. The private directory is ignored. Before any first push, verify the staged paths and the public commit identity. GitHub Pages, registry installation from npm, and hosted CI still require a live release. [Development and distribution](DEVELOPMENT.md)
