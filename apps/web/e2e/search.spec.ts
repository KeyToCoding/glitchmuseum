import { expect, test } from "@playwright/test";

test("global search supports the keyboard and navigates to a museum case", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Search site" }).focus();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search GlitchMuseum" });
  const input = dialog.getByRole("searchbox", {
    name: "Find a page or exhibit",
  });
  await expect(input).toBeFocused();
  await input.fill("something missing");
  await expect(dialog.getByRole("status")).toHaveText("0 matches");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "Search site" }).click();
  await input.fill("GM-001");
  await input.press("ArrowDown");
  await expect(
    dialog.getByRole("link", { name: /The Phantom Test/ }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/museum\/the-phantom-test$/);
  await expect(
    page.getByRole("heading", {
      name: "The Phantom Test",
      exact: true,
      level: 1,
    }),
  ).toBeVisible();
  await expect(dialog).toHaveCount(0);
});
