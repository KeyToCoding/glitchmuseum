# GlitchMuseum v0.1.0

Every AI mistake deserves a regression test.

This first release connects a browser museum to a deterministic command-line runner. Explore eight synthetic exhibits, inspect the event timeline, compare failing and corrected evidence, and export the same regression contract for CI.

## Highlights

- Failure-to-Fix Lab with portable test bundles and JSON reports.
- GlitchSpec 1.0.0, five JSON schemas, and SHA-256 fingerprints of complete case versions.
- Four portable packs spanning completion, tool reliability, instructions, and code consistency.
- A CLI, TypeScript API, and an independent consumer example. The example produces its own evidence and fails when the receipt is skipped.
- A static site. The checks run offline and require no provider account or model calls.

## Try it

[Live museum](https://fulminegit.github.io/glitchmuseum/) · [Release downloads](https://github.com/fulminegit/glitchmuseum/releases/tag/v0.1.0)

Follow the [quick start](../README.md#quick-start) to run the museum. Use the [first regression tutorial](FIRST-REGRESSION.md) to install the pinned release archive in a separate project and wire an observed fixture into CI.

This release evaluates supplied evidence. The included traces are synthetic examples, and no agent code is executed by the evaluator. Software and schemas use Apache 2.0. Original exhibits and documentation use CC BY 4.0.
