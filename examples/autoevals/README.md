# Pair an AutoEvals output score with a regression contract

This maintainer-run example checks both final text and the recorded tool
receipt. AutoEvals ExactMatch scores the text locally. GlitchMuseum applies
the same contract to both observed fixtures from the existing programmatic
example.

From this directory, with Node.js 24 or 26 installed, run:

```sh
npm ci --ignore-scripts
npm test
```

Both outputs receive a score of 1. The fixture with a recorded receipt
passes; the fixture without one fails. The script uses no model, API key,
or hosted Braintrust service.

Use both results if your CI job needs to verify the response and confirm
that the runner recorded a required action. Keep the two signals separate
in the CI summary. See the [AutoEvals project](https://github.com/braintrustdata/autoevals)
and the [shared evidence producer](../programmatic-api/).
