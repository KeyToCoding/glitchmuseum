# Independent API example

This directory is a consumer project with its own simulated export process and GlitchSpec contract. The fixture passed to the evaluator is built from events and state emitted during this execution. The sample demonstrates the API with no agent or provider account.

From the GlitchMuseum checkout, run `npm pack -w glitchmuseum-core --pack-destination .`. Copy the example directory outside the monorepo. Copy the resulting tarball into that directory under `vendor/`. From the copied directory run:

```sh
npm install --ignore-scripts --save-exact ./vendor/glitchmuseum-core-0.1.0.tgz
npm run verify
npm run verify -- --regression
```

The first verification exits 0. The second skips the receipt and exits 1. The contract contains a matched pair for reference. The consumer path supplies its own observed evidence to `runAssertions` from the tarball. Replace the sample's instrumentation with your agent or tool's trace adapter.

Copy the [CI example](../ci-integration/) to automate this pattern.
