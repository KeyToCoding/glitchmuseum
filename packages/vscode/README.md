# GlitchMuseum for VS Code

Validate GlitchSpec contracts, check recorded tool evidence, and inspect
regression results in the editor. The extension requires VS Code 1.100 or
later and a trusted workspace.

Install GlitchMuseum from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=glitchmuseum.glitchmuseum-vscode), or use [GlitchMuseum v0.3.0 on Open VSX](https://open-vsx.org/extension/glitchmuseum/glitchmuseum-vscode/0.3.0)
in editors that use that registry. In VS Code, download the
[release VSIX](https://github.com/fulminegit/glitchmuseum/releases/download/v0.3.0/glitchmuseum-vscode-0.3.0.vsix)
and run **Extensions: Install from VSIX**.
To build from source, run `npm ci` and `npm run build` from the repository root.

- Open a GlitchSpec bundle and run **GlitchMuseum: Validate Contract**.
- Run **GlitchMuseum: Verify Recorded Evidence** and select a bundle and
  recorded JSON fixture. The extension opens a Markdown report with
  PASS and FAIL rows and marks failed assertions in the Problems panel.

- Run **GlitchMuseum: Import Local Trace** to turn a selected Claude Code,
  Codex, Gemini CLI, OpenAI Agents SDK, ACP, LangChain, or single-trace OTLP
  recording in a supported format into an editable observed fixture.
- Run **GlitchMuseum: Explore Exhibit** to inspect a built-in bundle offline.

## Data and privacy

The extension reads files you select and uses the same local evaluator as
the CLI. It sends no evidence or telemetry over the network. The evaluator
treats paths inside recorded evidence as text. New fixtures and reports open
as unsaved documents. Review retained evidence before saving or sharing it.
