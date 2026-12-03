# Architecture

The browser and CLI consume the same strict TypeScript evaluator. Git tracks JSON exhibits and paired fixtures. The web build bundles public data and emits static files with hash-based routing. The CLI uses the bundled catalog or reads explicitly selected local JSON.

- `packages/core` owns the data contract, canonical SHA-256 fingerprints, and deterministic reports.
- `packages/spec` ships generated JSON Schemas.
- `packages/cli` binds local files and exit codes to the core API.
- `exhibits/` and `packs/` are the source data. Downloads carry complete, portable versions.
- `apps/web` presents the evidence and runs the same evaluator locally.

The evaluator works on recorded data. Recorded evidence can be incomplete, so a passing check establishes the declared assertion over the supplied fixture. The runner has no agent adapter, database, network client, or external code execution.

The homepage presents a real Lab alongside the product introduction. The same Lab component runs the synthetic case on the homepage and in the dedicated Lab. The separate Lab route loads its custom-fixture workflow on demand. The original museum artwork also loads on demand. Studio currently uses the existing local exhibit builder under both /studio and /builder.

The design uses a charcoal surface, a cool blue frame for the live evidence panel, and orange for actions and focus. Space Grotesk anchors titles, Inter carries prose, and JetBrains Mono identifies code and evidence. Motion is optional and the procedural artwork respects reduced-motion preferences.

The production sitemap lists the canonical homepage. Hash routes keep existing bookmarked exhibits working on static hosts. Individual exhibit pages would need separately generated HTML with their own canonical URLs before they could be listed independently in the sitemap.