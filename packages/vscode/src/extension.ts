import * as vscode from "vscode";
import {
  maxJsonBytes,
  parseJson,
  runAssertions,
  validateBundle,
} from "glitchmuseum-core";

async function chooseJson(title: string, preferred?: vscode.Uri) {
  const selection =
    preferred ??
    (
      await vscode.window.showOpenDialog({
        title,
        canSelectMany: false,
        filters: { JSON: ["json"] },
      })
    )?.[0];
  if (!selection) return;
  const stat = await vscode.workspace.fs.stat(selection);
  if (stat.type !== vscode.FileType.File || stat.size > maxJsonBytes)
    throw new Error("Choose a regular JSON file up to 1 MiB.");
  const bytes = await vscode.workspace.fs.readFile(selection);
  if (bytes.length > maxJsonBytes)
    throw new Error("JSON exceeds the file size limit.");
  return parseJson(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export function activate(context: vscode.ExtensionContext) {
  const output = vscode.window.createOutputChannel("GlitchMuseum");
  const diagnostics =
    vscode.languages.createDiagnosticCollection("GlitchMuseum");
  const handle = (operation: () => Promise<void>) => async () => {
    if (!vscode.workspace.isTrusted) {
      void vscode.window.showWarningMessage(
        "GlitchMuseum requires Workspace Trust.",
      );
      return;
    }
    diagnostics.clear();
    try {
      await operation();
    } catch {
      void vscode.window.showErrorMessage(
        "GlitchMuseum could not validate the selected data. Check the bundle and fixture format.",
      );
    }
  };
  context.subscriptions.push(
    output,
    diagnostics,
    vscode.commands.registerCommand(
      "glitchmuseum.validate",
      handle(async () => {
        const current = vscode.window.activeTextEditor?.document;
        const bundle = await chooseJson(
          "Choose a GlitchSpec contract",
          current?.languageId === "json" ? current.uri : undefined,
        );
        if (bundle === undefined) return;
        const { exhibit } = validateBundle(bundle);
        void vscode.window.showInformationMessage(
          "Valid GlitchMuseum contract " + exhibit.id,
        );
      }),
    ),
    vscode.commands.registerCommand(
      "glitchmuseum.verify",
      handle(async () => {
        const bundle = await chooseJson("Choose a GlitchSpec contract");
        if (bundle === undefined) return;
        const fixture = await chooseJson("Choose a recorded fixture");
        if (fixture === undefined) return;
        const report = runAssertions(bundle, fixture);
        const document = await vscode.workspace.openTextDocument({
          language: "markdown",
          content: [
            "# " + report.exhibitId + " " + report.status.toUpperCase(),
            "",
            report.counts.passed + "/" + report.counts.total + " checks passed",
            "",
            ...report.results.map(
              (check) =>
                "- " +
                (check.passed ? "PASS" : "FAIL") +
                " — " +
                check.id +
                " (" +
                check.operator +
                ")",
            ),
          ].join("\n"),
        });
        const errors = report.results.flatMap((check, index) =>
          check.passed
            ? []
            : [
                new vscode.Diagnostic(
                  new vscode.Range(
                    index + 4,
                    0,
                    index + 4,
                    document.lineAt(index + 4).text.length,
                  ),
                  "GlitchSpec assertion failed",
                  vscode.DiagnosticSeverity.Error,
                ),
              ],
        );
        diagnostics.set(document.uri, errors);
        output.appendLine(
          report.exhibitId + ": " + report.status.toUpperCase(),
        );
        await vscode.window.showTextDocument(document);
      }),
    ),
  );
}
