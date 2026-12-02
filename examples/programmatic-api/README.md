# Independent API example

This directory is a consumer project with its own simulated export process and GlitchSpec contract. The fixture passed to the evaluator is built from events and state emitted during this execution. The sample demonstrates the API with no agent or provider account.

Copy this example directory outside the monorepo. From the copy, install the pinned release archive and exercise the two outcomes.

```sh
npm install --ignore-scripts --save-exact https://github.com/fulminegit/glitchmuseum/releases/download/v0.1.0/glitchmuseum-core-0.1.0.tgz
npm run verify
npm run verify -- --regression
```

The first verification exits 0. The second skips the receipt and exits 1. The contract contains a matched pair for reference. The consumer path supplies its own observed evidence to `runAssertions` from the tarball. Replace the sample's instrumentation with your agent or tool's trace adapter.

Copy the [CI example](../ci-integration/) to automate this pattern.
