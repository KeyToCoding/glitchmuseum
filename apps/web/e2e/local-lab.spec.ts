import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("validates a local contract and reports observed evidence", async ({
  page,
}) => {
  await page.goto("./#/lab");
  const scope = page.locator("section.builder");
  await scope
    .getByLabel("Local contract")
    .setInputFiles("examples/programmatic-api/export-contract.json");
  const file = await readFile(
    "examples/programmatic-api/export-contract.json",
    "utf8",
  );
  const { failing } = JSON.parse(file);
  await scope.getByLabel("Observed fixture").setInputFiles({
    name: "observed.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...failing, mode: "observed" })),
  });
  await scope.getByRole("button", { name: "Run checks" }).click();
  await expect(scope.getByRole("status")).toContainText("FAIL");
  const expected = page.waitForEvent("download");
  await scope
    .getByRole("button", { name: "Download Markdown summary" })
    .click();
  const markdown = await readFile(await (await expected).path(), "utf8");
  expect(markdown).toContain("Verdict FAIL");
  expect(markdown).not.toContain("Export a small report");
  await scope.getByLabel("Observed fixture").setInputFiles({
    name: "observed.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(scope.getByRole("alert")).toBeVisible();
  await expect(
    scope.getByRole("button", { name: "Observed mode" }),
  ).toHaveCount(0);
});

test("offers only a configured immutable Action reference", async ({
  page,
}) => {
  await page.goto("./#/toolkit");
  const generator = page.locator("section.builder");
  await expect(
    generator.getByRole("heading", {
      name: "GitHub Actions workflow generator",
    }),
  ).toBeVisible();
  if (!(await generator.getByLabel("Action version").count())) {
    await expect(
      generator.getByText("A verified release is required", { exact: false }),
    ).toBeVisible();
    return;
  }
  await generator.getByLabel("Report mode").selectOption("summary");
  await expect(generator.locator("pre")).toContainText(
    /fulminegit\/glitchmuseum@[a-f0-9]{40}/,
  );
  await expect(generator.locator("pre")).toContainText("contents: read");
  const expected = page.waitForEvent("download");
  await generator.getByRole("button", { name: "Download workflow" }).click();
  expect(await readFile(await (await expected).path(), "utf8")).toContain(
    "GITHUB_STEP_SUMMARY",
  );
  await generator.getByLabel("Contract path").fill("../private.json");
  await expect(generator.getByRole("alert")).toBeVisible();
  await expect(
    generator.getByRole("button", { name: "Download workflow" }),
  ).toBeDisabled();
});
