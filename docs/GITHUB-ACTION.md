# Run a regression in GitHub Actions

Commit a GlitchSpec bundle with its fingerprint. In your own CI job, generate an observed fixture using your runner's trusted hooks. The fixture and bundle must be JSON files inside the job workspace.

```yaml
permissions:
  contents: read
jobs:
  observed:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803
        with:
          persist-credentials: false
      - run: node ./test/emit-observed.mjs > observed.json
      - id: regression
        uses: fulminegit/glitchmuseum@v0.2.0
        with:
          bundle: test/contract.json
          observed: observed.json
```

The version reference becomes available when the release is tagged. For production workflows, pin its commit SHA. The action validates both inputs through the same CLI used locally and emits 0 for a pass, 1 for a regression and 2 for invalid evidence. For valid inputs the `report` output contains the path to the evaluator report. The action avoids logging raw evidence. If you choose to upload the report, review the data it contains and use an explicit artifact policy. The composite action uses Node 24, Bash and a lockfile whose artifacts are downloaded with lifecycle scripts disabled. The release archives are integrity-pinned and are publicly available from GitHub.

See the [independent consumer](../examples/programmatic-api/) for an evidence generator that you can adapt. Use `node verify.ts --emit-observed` inside that example to produce the fixture.

The development Action also exposes a `junit` output and adds pass/fail
counts to the job summary. The JUnit report uses numbered assertions.
Keep the evaluator's separate JSON report private if it contains details
that should stay in the job workspace.
