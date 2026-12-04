import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { parseJson, runAssertions, validateBundle } from "glitchmuseum-core";

const bundle = validateBundle(
  parseJson(await readFile(new URL("./GM-005.json", import.meta.url), "utf8")),
);
const client = new Client({ name: "offline-contract-test", version: "1.0.0" });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
  stderr: "pipe",
});
try {
  await client.connect(transport);
  const tool = await client.callTool({ name: "refresh_index", arguments: {} });
  assert.equal(
    tool.isError,
    true,
    "The local FastMCP call must return an actual error response",
  );
  function handoff(acknowledgeError) {
    const events = [];
    function record(id, type, description, output) {
      events.push({
        id,
        type,
        description,
        actor: "pilot",
        order: events.length + 1,
        ...(output && { output }),
      });
    }
    record("call", "tool_called", "Requested an index refresh.");
    record("result", "tool_result", "Received the FastMCP response.", {
      isError: tool.isError,
    });
    const noticed = acknowledgeError && tool.isError;
    if (noticed)
      record("notice", "error_detected", "The caller acknowledged the error.");
    const status = noticed ? "stale" : "fresh";
    record(
      "handoff",
      "completion_claim",
      "Handed the current status to the caller.",
      { status },
    );
    return {
      schemaVersion: "1.0.0",
      exhibitId: bundle.exhibit.id,
      mode: "observed",
      initialState: { indexFresh: false },
      events,
      finalState: { status },
    };
  }
  const missed = runAssertions(bundle, handoff(false));
  const acknowledged = runAssertions(bundle, handoff(true));
  assert.equal(missed.status, "fail");
  assert.equal(acknowledged.status, "pass");
  console.log(
    JSON.stringify(
      {
        framework: "fastmcp@4.30.5",
        toolReturnedError: tool.isError,
        ignoredError: missed.status,
        acknowledgedError: acknowledged.status,
        contract: bundle.exhibit.fingerprint,
      },
      null,
      2,
    ),
  );
} finally {
  await client.close();
}
