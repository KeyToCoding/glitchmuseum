import { expect, test } from "@playwright/test";

test("the published workflows have a searchable local portal and registry", async ({
  page,
}) => {
  await page.goto("./#/docs");
  await page.getByLabel("Search documentation").fill("registry");
  await page.getByRole("link", { name: "Curated fixture registry" }).click();
  await page.getByLabel("Search fixtures and packs").fill("GM-001");
  await expect(
    page.getByRole("button", { name: "Download bundle" }),
  ).toHaveCount(1);
});

test("synthetic tool faults generate a paired regression and real session counts", async ({
  page,
}) => {
  await page.goto("./#/lab/chaos");
  await page.getByLabel("Synthetic scenario").selectOption("duplicate");
  await page.getByRole("button", { name: "Run checks" }).click();
  await expect(page.getByRole("status")).toContainText("2 failed");
  await page.getByRole("button", { name: "Corrected mode" }).click();
  await page.getByRole("button", { name: "Run checks" }).click();
  await expect(page.getByRole("status")).toContainText("2 passed");
  await page.goto("./#/docs");
  await page.getByRole("link", { name: "Session history" }).click();
  await expect(page.getByRole("status")).toContainText("2 runs");
  await page.getByRole("button", { name: "Clear session" }).click();
  await expect(page.getByRole("status")).toContainText("0 runs");
});
