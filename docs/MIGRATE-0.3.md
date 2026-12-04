# Upgrade from v0.2.0

Keep your GlitchSpec 1.0.0 bundles, assert IDs, recorded fixtures, and pack
definitions. Existing `verify`, `validate`, and `pack` commands keep
their previous syntax and exit codes.

- Update the CLI, Core and Spec versions together when your project uses
  all three. Review dependency and lockfile changes and run your existing
  regression check before upgrading your workflow.
- Retain the immutable Action pin until your CI preview has passed. A
  valid run can now expose an additional JUnit summary.
- To share results, prefer the JSON summary in the Lab. It carries
  assertion numbers and outcomes. Examine the detailed local report
  before sharing it.
- Treat Studio project downloads as editable local drafts. They include
  draft text and selected evidence. Use the reviewed fixture export when
  you need to share only the recorded evidence.

See the [local evidence guide](LOCAL-EVIDENCE.md) for trace formats and
their privacy boundaries.
