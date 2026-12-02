# glitchmuseum-core

Use this offline TypeScript/JavaScript module to validate a GlitchSpec bundle or run assertions against evidence collected by an agent adapter.

```ts
import {
  loadPortablePack,
  runAssertions,
  verifyPack,
  validateBundle,
  reportJson,
} from "glitchmuseum-core";

const bundle = validateBundle(downloadedJson);
const report = runAssertions(bundle, observedFixture);
console.log(reportJson(report));
const packReport = verifyPack(loadPortablePack(downloadedPack), "corrected");
```

`validateExhibit`, `validateFixture`, and `loadPack` check individual documents. `fingerprintBundle` computes the case digest and `digestJson` computes the digest of arbitrary plain JSON. `runAssertions` verifies a bundle and a supplied fixture against the exhibit's assertions. The returned report contains the revision, distinct case and fixture fingerprints, and individual results. Validation failures throw an error. A failing assertion is returned as a report with status `fail`.

The module needs no filesystem, network, or provider access to evaluate input. Hosts are responsible for limiting and sanitizing data before publication.
