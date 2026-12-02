# Custom exhibit template

Use the paired [Phantom Test files](../../exhibits/GM-001/) as a complete template. Copy the three JSON files together, set a new stable ID and slug, remove the old fingerprint, and replace the task, event evidence, assertion intent, source metadata, and limitations. Keep event IDs unique and match the exhibit timeline to the failing fixture. See the [schema](../../docs/GLITCHSPEC.md).

`invalid-exhibit.json` is a deliberate negative example. `npm run cli -- validate examples/custom-exhibit/invalid-exhibit.json` returns exit code 2.
