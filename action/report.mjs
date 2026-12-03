import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const [reportPath, junitPath] = process.argv.slice(2);
const { counts, results, status } = JSON.parse(
  readFileSync(reportPath, "utf8"),
);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    "## GlitchMuseum regression check\n\n" +
      (status === "pass" ? "PASS" : "FAIL") +
      ` — ${counts.passed}/${counts.total} checks passed.\n\n`,
  );
}

// Use generated assertion numbers so no authored text or evidence reaches XML.
const cases = results.map(
  (result, index) =>
    `  <testcase classname="GlitchMuseum" name="check-${index + 1}">` +
    (result.passed ? "" : '<failure message="Regression check failed"/>') +
    "</testcase>",
);
writeFileSync(
  junitPath,
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<testsuite name="GlitchMuseum" tests="${counts.total}" failures="${counts.failed}">\n` +
    cases.join("\n") +
    "\n</testsuite>\n",
);
