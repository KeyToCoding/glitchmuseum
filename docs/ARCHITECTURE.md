# Architecture

The browser and CLI consume the same strict TypeScript evaluator. Git tracks JSON exhibits and paired fixtures. The web build bundles public data and emits static files with hash-based routing. The CLI uses the bundled catalog or reads explicitly selected local JSON.

- `packages/core` owns the data contract, canonical SHA-256 fingerprints, and deterministic reports.
- `packages/spec` ships generated JSON Schemas.
- `packages/cli` binds local files and exit codes to the core API.
- `exhibits/` and `packs/` are the source data. Downloads carry complete, portable versions.
- `apps/web` presents the evidence and runs the same evaluator locally.

The evaluator works on recorded data. Recorded evidence can be incomplete, so a passing check establishes the declared assertion over the supplied fixture. The runner has no agent adapter, database, network client, or external code execution.

The visual system pairs a split editorial hero, a procedural pixel sculpture of a fragmented museum pillar, and a ruled accession register. Background `#121311`, raised surface `#20211F`, text `#F5F5ED`, orange `#FB923C`, and distinct pass/fail colors. Space Grotesk anchors titles, Inter carries prose, and JetBrains Mono identifies evidence.
