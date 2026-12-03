# GlitchMuseum for VS Code

Build the repository with `npm ci` and `npm run build`. Install the candidate
VSIX with the editor's **Extensions: Install from VSIX** command. The
extension requires VS Code 1.100 or later and a trusted workspace.

- Open a GlitchSpec bundle and run **GlitchMuseum: Validate Contract**.
- Run **GlitchMuseum: Verify Recorded Evidence** and select a bundle and
  recorded JSON fixture. The extension opens a Markdown report with
  PASS and FAIL rows and marks failed assertions in the Problems panel.

The commands use the same local evaluator as the CLI. Recorded file
references are data for assertions and are never opened by the evaluator.

- Run **GlitchMuseum: Import Local Trace** to turn a selected Claude Code,
  Codex or Gemini CLI recording into an editable observed fixture. Review
  the new document before saving.
- Run **GlitchMuseum: Explore Exhibit** to inspect a built-in bundle offline.
