# Contributing to GlitchMuseum

1. Choose a recurring failure with observable evidence. Check the [collection](exhibits/) for the same pattern.
2. Copy the [custom exhibit layout](examples/custom-exhibit/) into `exhibits/GM-<id>/`. Ask the maintainer to assign an available ID in the proposal. Keep the ID stable after merge.
3. Label the case as synthetic, documented incident, or contributed trace. For a real trace, obtain publication permission and record the source and license before sending a pull request.
4. Write the task, failure explanation, and mitigation. Include paired fixture files with the same initial state. Mark the event where the failure becomes observable.
5. Declare checks that fail for the intended reason and pass against the corrected fixture. Add a regression test for new behavior.
6. Build the core, refresh the fingerprints with `node scripts/validate.mjs --stamp`, and run `npm run check`. Review the diff before opening a PR.
7. Maintainers review evidence, licensing, sanitization, check quality, and reproducibility.

Remove credentials, personal information, internal paths, and customer data before sharing evidence. The automatic scan flags some patterns and cannot establish that a trace is safe to publish.

First contributions can strengthen an assertion against missing evidence, improve keyboard navigation, or add an example showing how an evaluation tool can emit an observed fixture. Propose the intended behavior and its evidence first.

Choose a [good first issue](https://github.com/fulminegit/glitchmuseum/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) for a concrete task with acceptance criteria.
