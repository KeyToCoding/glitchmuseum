import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  assertionSchema,
  parseJson,
  runAssertions,
  validateExhibit,
} from "../../../packages/core/src/index.js";

test("compares recorded evidence and exports a summary without event payloads", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Diff" })
    .click();
  await expect(page.getByRole("heading", { name: "Agent Diff" })).toBeVisible();
  await page.getByRole("button", { name: "Try The Phantom Test" }).click();
  await expect(page.getByRole("status")).toContainText("3 event differences");
  await expect(page.getByText("No matching event.")).toBeVisible();
  await page.getByRole("button", { name: "Next event" }).click();
  const candidate = page.locator(".diff-suggestion pre code");
  await expect(candidate).toContainText("test_finished");
  const rule = assertionSchema.parse(JSON.parse(await candidate.innerText()));
  expect(rule.op).toBe("eventExists");
  const source = new URL("../../../exhibits/GM-001/", import.meta.url);
  const fixture = async (name: string) =>
    parseJson(await readFile(new URL(name + ".json", source), "utf8"));
  const exhibit = validateExhibit(await fixture("exhibit"));
  delete exhibit.fingerprint;
  const failing = await fixture("failing");
  const corrected = await fixture("corrected");
  const bundle = {
    exhibit: { ...exhibit, assertions: [rule] },
    failing,
    corrected,
  };
  expect(runAssertions(bundle, failing).status).toBe("fail");
  expect(runAssertions(bundle, corrected).status).toBe("pass");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON summary" }).click();
  const summary = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  expect(summary.events[1]).toHaveProperty("type", "test_finished");
  expect(summary.events[1]).not.toHaveProperty("output");
  expect(JSON.stringify(summary)).not.toContain("testsPassed");
  await page.getByRole("checkbox").check();
  await expect(page.locator(".diff-status")).toHaveText("Unchanged");
  await page.getByRole("button", { name: "Clear fixtures" }).click();
  for (const [label, mode] of [
    ["Before fixture", "failing"],
    ["After fixture", "corrected"],
  ]) {
    await page.getByLabel(label!).setInputFiles({
      name: mode + ".json",
      mimeType: "application/json",
      buffer: await readFile(new URL(mode + ".json", source)),
    });
    await expect(page.getByText("Reading fixture…")).toHaveCount(0);
  }
  await expect(page.getByRole("status")).toContainText("3 event differences");
});

test("clears a stale result when an invalid local fixture is selected", async ({
  page,
}) => {
  await page.goto("./#/studio/compare");
  await page.getByRole("button", { name: "Try The Phantom Test" }).click();
  await page.getByLabel("Before fixture").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"sensitive-marker":true}'),
  });
  await expect(page.getByRole("alert")).toContainText("before file");
  await expect(page.getByRole("alert")).not.toContainText("sensitive-marker");
  await expect(
    page.getByRole("button", { name: "Download JSON summary" }),
  ).toHaveCount(0);
});
