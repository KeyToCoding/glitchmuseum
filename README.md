<img src="apps/web/public/mark.svg" width="56" alt="GlitchMuseum mark" />

# GlitchMuseum

**Every AI mistake deserves a regression test.**

GlitchMuseum is an open-source museum and reliability toolkit that turns AI agent failures into portable regression tests. Explore a case, replay its evidence, run its paired fixtures, and reuse the same checks against evidence from your own project.

![GlitchMuseum homepage with the fragmented museum sculpture and collection](docs/assets/home-desktop.png)

## Quick start

[Open the live museum](https://fulminegit.github.io/glitchmuseum/) · [Try the Failure-to-Fix Lab](https://fulminegit.github.io/glitchmuseum/#/lab) · [Integration kit](docs/INTEGRATION-KIT.md) · [Download v0.2.0](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.2.0)

Install the CLI in an empty directory with Node.js 24 or 26. The package is available from the public npm registry. [GitHub release archives](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.2.0) are also available.

```sh
npm init -y
npm install --save-dev --save-exact glitchmuseum@0.2.0
npx --no-install glitchmuseum verify GM-001 --fixture corrected
npx --no-install glitchmuseum verify GM-001 --fixture failing
```

The first run passes all three rules. The second reports missing test evidence and exits 1. See the [integration kit](docs/INTEGRATION-KIT.md) to check evidence emitted by your own project.

For the TypeScript API and JSON schemas, install the pinned npm packages.

```sh
npm install --save-exact glitchmuseum-core@0.2.0 glitchmuseum-spec@0.2.0
```

### Run the website locally

Use Node.js 24 LTS or 26 LTS, npm, and Git. From a checkout:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Try **The Phantom Test** in the Failure-to-Fix Lab. The same rules return FAIL for the unsupported claim and PASS for the corrected record. Both outcomes are calculated in the browser. Use **Download test bundle** to take the exact contract to your terminal or CI.

![The Failure-to-Fix Lab showing a passing report with three assertions](docs/assets/lab.png)

## Run and export cases

```sh
npm run build
npm run cli -- list
npm run cli -- show GM-001
npm run cli -- verify GM-001 --fixture failing
npm run cli -- verify GM-001 --fixture corrected --json
npm run cli -- pack verify completion-integrity --fixture corrected
npm run --silent cli -- export GM-001 > GM-001.json
npm run cli -- validate ./GM-001.json
```

The failing command is expected to exit 1. Success exits 0. Invalid input or an operational error exits 2. CLI input files must be inside the current directory. The packs page and exhibit pages can also download the JSON directly.

## Verify your own recorded evidence

The demo fixtures illustrate the contract. For a regression check in your project, instrument your producer to emit one observed fixture per run and pass it to the core API.

```ts
import { reportJson, runAssertions } from "glitchmuseum-core";

const report = runAssertions(bundle, observedFixture);
process.stdout.write(reportJson(report));
process.exitCode = report.status === "pass" ? 0 : 1;
```

Follow the [first regression tutorial](docs/FIRST-REGRESSION.md) for a complete consumer, tarball installation, and a deliberate CI failure. The [CI example](examples/ci-integration/) exercises evidence generated in the consumer.

## GlitchSpec and Glitch Packs

[GlitchSpec 1.0.0](docs/GLITCHSPEC.md) specifies JSON exhibits, events, assertion operators, fixtures, and packs. The [schema workspace](packages/spec/) ships JSON Schema documents. A stable accession ID identifies the case, while a SHA-256 fingerprint identifies the exact paired bundle version.

Glitch Packs group reusable contracts and fixtures for Completion Integrity, Tool Reliability, Instruction Integrity, and Code Consistency. Each exported pack contains the data needed to run it offline. Programmatic consumers can load a pack or verify it through the core package.

## Project map

- `packages/core` validates GlitchSpec, hashes canonical data, and evaluates assertions.
- `packages/cli` runs the core with local files, bundled data, and CI-friendly exit codes.
- `apps/web` is a static React site using the shared evaluator.
- `exhibits/` and `packs/` are versioned source data.
- `packages/spec` ships generated schemas for other tools.

[Architecture](docs/ARCHITECTURE.md) · [Development and deployment](docs/DEVELOPMENT.md) · [Testing](docs/TESTING.md) · [Landscape](docs/LANDSCAPE.md) · [Roadmap](docs/ROADMAP.md) · [Impact](docs/IMPACT.md)

## Contributing

Start with the [contribution guide](CONTRIBUTING.md) or the [step-by-step exhibit guide](docs/ADD-AN-EXHIBIT.md). Review the [code of conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md) before sharing traces.

Browse [unassigned good first issues](https://github.com/fulminegit/glitchmuseum/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee) for a scoped first contribution or [help wanted issues](https://github.com/fulminegit/glitchmuseum/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22+no%3Aassignee) for examples and compatibility work. Check the issue for existing pull requests and ask if the scope is unclear.

## Scope and licenses

The first eight exhibits are synthetic. Verdicts apply to supplied evidence, and a passing corrected fixture demonstrates satisfaction of the declared assertions. The evaluator has no model inference, shell execution, or agent sandbox. It needs no account or API key. Trace authors must remove sensitive data and verify permission before publication.

Software and schemas use the [Apache License 2.0](LICENSE). Original exhibits, fixtures, and documentation use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [NOTICE](NOTICE) for scope and third-party notices.

## Author and run your own regression

Open the visual builder from the museum navigation on this development branch. [Import and review a local trace](docs/TRACE-TO-TEST.md), [evaluate it in GitHub Actions](docs/GITHUB-ACTION.md), or adapt the [FastMCP example](examples/mcp/).

## Next Generation development

The development branch contains a local release candidate. Follow the
[development guide](docs/NEXT-GENERATION.md) for Studio projects, local MCP
configuration, the Python SDK, the VS Code candidate and the benchmark.
The install command above selects the currently published release.
