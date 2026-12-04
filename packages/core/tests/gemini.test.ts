import { expect, test } from "vitest";
import { importTrace } from "../src/index.js";

const sessionId = "test-session";
const message = {
  type: "gemini",
  id: "test-1",
  content: [{ text: "private-marker" }],
  toolCalls: [
    {
      id: "original-tool-id",
      name: "private-name",
      args: { private: true },
      status: "error",
    },
  ],
};

test("Gemini snapshot and append-only journal both preserve anonymous receipts", () => {
  const snapshot = importTrace(
    JSON.stringify({ sessionId, messages: [message] }),
    "gemini-cli",
  );
  const journal = importTrace(
    [JSON.stringify({ sessionId }), JSON.stringify(message)].join("\n"),
    "gemini-cli",
  );
  expect(journal).toEqual(snapshot);
  expect(snapshot.events.map((event) => event.type)).toEqual([
    "tool_called",
    "tool_result",
  ]);
  expect(snapshot.events[1]?.output).toEqual({
    call: "call-1",
    outcome: "error",
  });
  expect(JSON.stringify(snapshot)).not.toContain("private");
  expect(JSON.stringify(snapshot)).not.toContain("original-tool-id");
});

test("Gemini refuses a journal that would require reconstructing edits", () => {
  const journal = [
    JSON.stringify({ sessionId }),
    JSON.stringify(message),
    JSON.stringify({ $rewindTo: "test-1" }),
  ].join("\n");
  expect(() => importTrace(journal, "gemini-cli")).toThrow(/without edits/);
});
