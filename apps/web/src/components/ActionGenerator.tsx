import { useState } from "react";
import { downloadText } from "../lib/download";

const safePath =
  /^(?:[A-Za-z0-9_][A-Za-z0-9_. -]*\/)*[A-Za-z0-9_][A-Za-z0-9_. -]*\.json$/;

function workflow(
  ref: string,
  bundle: string,
  observed: string,
  summary: boolean,
) {
  const report = summary
    ? [
        "      - name: Summarize the verdict",
        "        if: always() && steps.check.outputs.report != ''",
        "        env:",
        "          REPORT: ${{ steps.check.outputs.report }}",
        '        run: jq -r \'"GlitchMuseum \\(.status) — \\(.counts.passed) passed, \\(.counts.failed) failed"\' "$REPORT" >> "$GITHUB_STEP_SUMMARY"',
      ]
    : [];
  return [
    "name: Check observed evidence",
    "on:",
    "  pull_request:",
    "  workflow_dispatch:",
    "permissions:",
    "  contents: read",
    "jobs:",
    "  regression:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803",
    "        with:",
    "          persist-credentials: false",
    "      # Add your trusted evidence generator here if the fixture is produced during CI.",
    "      - id: check",
    "        uses: fulminegit/glitchmuseum@" + ref,
    "        with:",
    "          bundle: " + JSON.stringify(bundle),
    "          observed: " + JSON.stringify(observed),
    ...report,
    "",
  ].join("\n");
}

export function ActionGenerator() {
  const published = import.meta.env.VITE_GM_ACTION_SHA;
  const [bundle, setBundle] = useState("test/contract.json");
  const [observed, setObserved] = useState("test/observed.json");
  const [summary, setSummary] = useState(false);
  const [status, setStatus] = useState("");
  const ref =
    typeof published === "string" && /^[a-f0-9]{40}$/.test(published)
      ? published
      : "";
  const valid = safePath.test(bundle) && safePath.test(observed);
  const yaml = ref && valid ? workflow(ref, bundle, observed, summary) : "";
  return (
    <section className="builder">
      <h2>GitHub Actions workflow generator</h2>
      {!ref ? (
        <p>
          A verified release is required before this page can generate an
          installable workflow.
        </p>
      ) : (
        <>
          <div className="builder-grid">
            <label>
              Contract path
              <input
                maxLength={240}
                value={bundle}
                onChange={(event) => {
                  setBundle(event.target.value);
                  setStatus("");
                }}
              />
            </label>
            <label>
              Fixture path
              <input
                maxLength={240}
                value={observed}
                onChange={(event) => {
                  setObserved(event.target.value);
                  setStatus("");
                }}
              />
            </label>
            <label>
              Action version
              <select defaultValue={ref}>
                <option value={ref}>Pinned release ({ref.slice(0, 7)})</option>
              </select>
            </label>
            <label>
              Report mode
              <select
                value={summary ? "summary" : "json"}
                onChange={(event) => {
                  setSummary(event.target.value === "summary");
                  setStatus("");
                }}
              >
                <option value="json">Local JSON report</option>
                <option value="summary">JSON and workflow summary</option>
              </select>
            </label>
          </div>
          {!valid && (
            <p role="alert">
              Use relative .json paths with letters, digits, spaces, dots,
              underscores or hyphens.
            </p>
          )}
          <pre className="code-block" tabIndex={0}>
            {yaml}
          </pre>
          <button
            className="button subtle"
            disabled={!yaml}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(yaml);
                setStatus("Copied workflow.");
              } catch {
                setStatus(
                  "Clipboard unavailable. Select the YAML or download it.",
                );
              }
            }}
          >
            Copy workflow
          </button>
          <button
            className="button subtle"
            disabled={!yaml}
            onClick={() => downloadText("glitchmuseum.yml", yaml, "text/yaml")}
          >
            Download workflow
          </button>
          <p role="status">{status}</p>
          <p>
            Save it under .github/workflows and generate the fixture before the
            evaluator runs. Exit code 0 passes, 1 indicates a regression and 2
            indicates invalid input.
          </p>
        </>
      )}
      <a href="https://github.com/fulminegit/glitchmuseum/blob/main/docs/GITHUB-ACTION.md">
        Action integration guide
      </a>
    </section>
  );
}
