# Add an exhibit

Pick a specific failure pattern that can be demonstrated with sanitized evidence. Start with a synthetic case unless you have permission to publish the trace and can verify its source and license.

1. Propose the pattern using the [New exhibit issue template](../.github/ISSUE_TEMPLATE/new-exhibit.md). Agree on a stable ID with the maintainer. Explain the observable condition and why it matters.
2. Copy the three files from [GM-001](../exhibits/GM-001/) into a folder named for the assigned ID. Change the IDs, slug, title, source metadata, attribution, and narrative. Remove the old fingerprint and set the revision to 1.
3. Write the failing event sequence. Keep it identical in the exhibit and failing fixture. Give the corrected fixture the same initial state and change the smallest part of the evidence that demonstrates the fix.
4. Choose an [assertion operator](GLITCHSPEC.md#events-and-assertions) and assert observable data. Prefer the actual tool or test result over the agent's summary. Include a limitation describing what the fixtures cannot prove.
5. Remove personal data, secrets, and internal references. Verify that every source link and license may be published. Then run:

```sh
npm ci
npm run build -w glitchmuseum-core
node scripts/validate.mjs --stamp
npm run build
npm run cli -- verify GM-900 --fixture failing
npm run cli -- verify GM-900 --fixture corrected
npm test
```

Replace `GM-900` with the assigned ID. Expect the failing command to return 1, with the specific result you intended. The corrected command should return 0. Review the diff, including the regenerated fingerprint. Describe the provenance, the failing assertion IDs, and the commands you ran in your pull request. [Contribution guide](../CONTRIBUTING.md)

The visual builder can author the paired timelines and download the catalog files. Review each export and complete the source, license and author credit. [Builder guide](TRACE-TO-TEST.md)
