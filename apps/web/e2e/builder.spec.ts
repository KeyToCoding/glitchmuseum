import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  parseJson,
  runAssertions,
  validateBundle,
  validateFixture,
} from "../../../packages/core/src/index.js";
test("review a local trace, edit a rule and export a portable pair", async ({
  page,
}) => {
  await page.goto("./#/studio");
  await expect(
    page.getByRole("heading", { name: "Visual Exhibit Builder" }),
  ).toBeVisible();
  await page
    .getByLabel("Local trace file")
    .setInputFiles("examples/traces/claude-code.jsonl");
  await expect(
    page.getByRole("group", { name: "Anonymized preview" }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText("private-marker");
  const observedButton = page.getByRole("button", {
    name: "Download observed fixture",
  });
  await expect(observedButton).toBeDisabled();
  await page.getByLabel("I reviewed the retained evidence").check();
  await expect(
    page.getByRole("button", { name: "Add suggested rules" }),
  ).toBeEnabled();
  const receipt = page.waitForEvent("download");
  await observedButton.click();
  const observed = validateFixture(
    parseJson(await readFile(await (await receipt).path(), "utf8")),
  );
  await page.getByRole("button", { name: "Use reviewed events" }).click();
  await page.getByLabel("Condition").selectOption("forbid");
  await page
    .getByRole("combobox", { name: "Signal", exact: true })
    .selectOption("failed result");
  await page.getByRole("button", { name: "Validate both timelines" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Corrected timeline: pass",
  );
  const exportButton = page.getByRole("button", {
    name: "Download regression bundle",
  });
  await expect(exportButton).toBeDisabled();
  await page.getByLabel("I reviewed the export").check();
  const download = page.waitForEvent("download");
  await exportButton.click();
  const bundle = validateBundle(
    parseJson(await readFile(await (await download).path(), "utf8")),
  );
  expect(runAssertions(bundle, observed).status).toBe("fail");
  expect(runAssertions(bundle, bundle.corrected).status).toBe("pass");
  await page.getByLabel("Title", { exact: true }).fill("Changed draft");
  await expect(exportButton).toHaveCount(0);
});
test("rejects invalid evidence without exposing raw input", async ({
  page,
}) => {
  await page.goto("./#/builder");
  await page.getByLabel("Local trace file").setInputFiles({
    name: "case.jsonl",
    mimeType: "application/json",
    buffer: Buffer.from("private-marker"),
  });
  await expect(page.getByRole("alert")).toContainText("line 1");
  await expect(page.locator("main")).not.toContainText("private-marker");
  await expect(
    page.getByRole("button", { name: "Use reviewed events" }),
  ).toHaveCount(0);
});

test("moves a trace event down with the keyboard and keeps focus", async ({
  page,
}) => {
  await page.goto("./#/builder");
  const failing = page.getByRole("group", { name: "Failing timeline" });
  await expect(
    failing.getByRole("button", { name: "Move up event 1" }),
  ).toBeDisabled();
  await expect(
    failing.getByRole("button", { name: "Move down event 1" }),
  ).toBeDisabled();
  const corrected = page.getByRole("group", { name: "Corrected timeline" });
  const eventType = (index: number) =>
    corrected.locator(".builder-event").nth(index).locator("select").first();
  await expect(eventType(0)).toHaveValue("tool_called");
  await expect(eventType(1)).toHaveValue("tool_result");
  await expect(
    corrected.getByRole("button", { name: "Move up event 1" }),
  ).toBeDisabled();
  await expect(
    corrected.getByRole("button", { name: "Move down event 2" }),
  ).toBeDisabled();
  const firstDown = corrected.getByRole("button", {
    name: "Move down event 1",
  });
  await expect(firstDown).toHaveText("Move down");
  // Label in Name (WCAG 2.5.3): the accessible name starts with the visible text and still names the event.
  await expect(firstDown).toHaveAccessibleName("Move down event 1");
  await expect(
    corrected.getByRole("button", { name: "Move up event 2" }),
  ).toHaveAccessibleName("Move up event 2");
  await expect(
    corrected.getByRole("button", { name: "Move up event 2" }),
  ).toHaveText("Move up");
  await firstDown.focus();
  await page.keyboard.press("Enter");
  await expect(eventType(0)).toHaveValue("tool_result");
  await expect(eventType(1)).toHaveValue("tool_called");
  await expect(
    corrected.getByRole("button", { name: "Move down event 2" }),
  ).toBeDisabled();
  const movedUp = corrected.getByRole("button", { name: "Move up event 2" });
  await expect(movedUp).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(eventType(0)).toHaveValue("tool_called");
  await expect(eventType(1)).toHaveValue("tool_result");
  await expect(firstDown).toBeFocused();

  const filter = corrected.getByLabel("Filter corrected events");
  await filter.fill("tool_called");
  await expect(corrected.locator(".builder-event")).toHaveCount(1);
  await firstDown.focus();
  await page.keyboard.press("Space");
  await expect(movedUp).toBeFocused();
  await filter.clear();
  await expect(eventType(0)).toHaveValue("tool_result");
  await expect(eventType(1)).toHaveValue("tool_called");
});
