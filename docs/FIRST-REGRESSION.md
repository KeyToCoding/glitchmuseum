# Run your first agent regression test

Start with Node.js 24 LTS and a local checkout. The exercise works without model credentials or a published package.

## See the behavior in the museum

Run `npm ci` and `npm run dev`. In the Failure-to-Fix Lab, run **The Phantom Test** in Failure mode, then in Corrected mode. The failure trace includes a completion claim with no test result. The corrected trace records the runner's successful result first. Select **Download test bundle** to save both fixtures and the contract.

With a built checkout, run that same artifact from the repository directory. Put the downloaded file inside this directory first.

```sh
npm run build
npm run cli -- verify ./GM-001.json --fixture corrected
npm run cli -- verify ./GM-001.json --fixture failing
```

The corrected fixture returns 0. The failing fixture returns 1. Code 2 means the input could not be verified and should fail CI as well.

## Run evidence from an independent project

Copy [the consumer example](../examples/programmatic-api/) into a new directory outside the checkout. Install the pinned Core archive directly from the public GitHub release. The generated lockfile records its integrity. From the new directory, run:

```sh
npm install --ignore-scripts --save-exact https://github.com/fulminegit/glitchmuseum/releases/download/v0.1.0/glitchmuseum-core-0.1.0.tgz
npm run verify
npm run verify -- --regression
```

The example hashes a small CSV in the normal run and records the receipt before the completion event. The deliberate regression skips the receipt. Both executions supply their own observed evidence to the API. Inspect the JSON report and the exit status (`$LASTEXITCODE` in PowerShell or `$?` immediately after the command in a POSIX shell).

## Apply it to your runner

1. Choose one invariant reviewers already check, such as a tool result arriving before a completion claim.
2. Keep the case bundle in your test assets. Use its ID and fingerprint to identify the exact contract in reports.
3. At the end of one test run, map sanitized events to an `observed` fixture. Take results from trusted runner hooks and use the exact paths the assertion reads. Keep event IDs unique and order increasing.
4. Call `runAssertions(bundle, observedFixture)`. Exit 1 for a failing report. Surface invalid input as an error so a missing fixture cannot silently pass.
5. Copy the [consumer workflow](../examples/ci-integration/) and commit its dependency lockfile. Make one deliberate change that breaks the invariant and confirm the CI job fails. Remove that change before release.

Matching a contract shows that the supplied evidence meets its assertions. A useful integration captures a real signal from your runner and documents what the signal can establish. See [GlitchSpec](GLITCHSPEC.md).
