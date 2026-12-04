import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { ExactMatch } from "autoevals";
import { parseJson, runAssertions } from "glitchmuseum-core";

const producer = fileURLToPath(
  new URL("../programmatic-api/verify.ts", import.meta.url),
);
const contract = parseJson(
  await readFile(
    new URL("../programmatic-api/export-contract.json", import.meta.url),
    "utf8",
  ),
);

for (const regression of [false, true]) {
  const fixture = parseJson(
    execFileSync(
      process.execPath,
      [producer, "--emit-observed", ...(regression ? ["--regression"] : [])],
      { encoding: "utf8", timeout: 5000 },
    ),
  );
  const outcome = await ExactMatch({
    output: "export complete",
    expected: "export complete",
  });
  const result = runAssertions(contract, fixture);
  assert.equal(outcome.score, 1);
  assert.equal(result.status, regression ? "fail" : "pass");
  console.log(
    JSON.stringify({ outputScore: outcome.score, evidence: result.status }),
  );
}
