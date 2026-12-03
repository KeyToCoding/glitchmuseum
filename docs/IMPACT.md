# Ecosystem impact

The [first public release](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.1.0) includes three installable archives. The [live museum](https://fulminegit.github.io/glitchmuseum/) provides the same evaluator in the browser. The release archives passed an independent installation smoke test performed by the project maintainer. An [external pull request](https://github.com/fulminegit/glitchmuseum/pull/6) proposes documentation and test coverage for required fields in response to [issue #4](https://github.com/fulminegit/glitchmuseum/issues/4). The proposal was open at the time of this update. Independent downstream use still needs public evidence.

Record each verified integration with the consumer repository, exact commit or release, the fixture or workflow reused, and the outcome. Link sustained usage to downstream manifests and active CI references. Cite release URLs and registry download periods only after publication. Record independent contributors, substantial PRs, and fixes alongside the linked issue and resulting change.

## Adoption plan

1. Publish one reproducible release and a copyable workflow for evaluating consumer-generated evidence.
2. Invite maintainers of agent frameworks, MCP tool projects, evaluation tooling, and coding-agent integrations to try a small contract for a recurring failure.
3. Collect feedback on adapter effort, fixture fidelity, and false positives. Publish revisions linked to consented issues and concrete regressions.
4. Track maintenance, usage, and dependents over time. Update claims only from linked evidence.

## Public evidence

| Date (UTC) | Evidence | Classification |
| --- | --- | --- |
| 2026-12-03 | [PR #7 by hub-mayank](https://github.com/fulminegit/glitchmuseum/pull/7) clarified missing-fixture diagnostics and added a regression test. The changes passed the [three-platform CI](https://github.com/fulminegit/glitchmuseum/actions/runs/47030500775) and were merged. | One external contributor with a merged PR |
| 2026-12-03 | [PR #6](https://github.com/fulminegit/glitchmuseum/pull/6) proposed coverage and documentation for required evidence. | Open external contribution |
| 2026-12-03 | [Up For Grabs #6543](https://github.com/up-for-grabs/up-for-grabs.net/pull/6543) | Pending listing request |

The FastMCP example and the TypeScript and Python consumers are maintainer-run checks. Downstream workflows, independent adoption and registry downloads remain unverified.

| 2026-12-03 | [v0.2.0](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.2.0) · [CI matrix](https://github.com/fulminegit/glitchmuseum/actions/runs/47054452233) · [Pages checks](https://github.com/fulminegit/glitchmuseum/actions/runs/47054758236) | Public release and maintainer verification |
