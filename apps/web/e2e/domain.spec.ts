import { expect, test } from "@playwright/test";

test("the root deployment preserves the original project URL and discovers its sitemap", async ({
  page,
  request,
  baseURL,
}) => {
  test.skip(!baseURL || new URL(baseURL).pathname !== "/");
  await page.goto("./glitchmuseum/?source=legacy#/museum/the-phantom-test");
  await expect(
    page.getByRole("heading", { name: "The Phantom Test", exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).pathname).toBe("/");
  expect(new URL(page.url()).searchParams.get("source")).toBe("legacy");

  const robots = await request.get("./robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("/sitemap.xml");
  const sitemap = await request.get("./sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/cases/the-phantom-test/");

  await page.goto("./cases/the-phantom-test/");
  await expect(
    page.getByRole("heading", { name: "The Phantom Test", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Open the interactive exhibit" })
    .click();
  await expect(page).toHaveURL(/#\/museum\/the-phantom-test$/);
  await expect(
    page.getByRole("heading", { name: "The Phantom Test", exact: true }),
  ).toBeVisible();
});
