import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, category: string) =>
  page.locator(`#skills-section button[data-category="${category}"]`);

const highlighted = (page: Page) =>
  page.locator("#skills-section .sc-tag.is-active").allTextContents();

const DATABASE = ["Sequelize", "MongoDB", "MariaDB", "MySQL", "PostgreSQL"];
const TOOLS = ["Git", "GitHub", "Vercel", "Vite"];

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await button(page, "all").scrollIntoViewIfNeeded();
});

test("starts on all with nothing highlighted or dimmed", async ({ page }) => {
  await expect(button(page, "all")).toHaveAttribute("aria-pressed", "true");
  expect(await highlighted(page)).toEqual([]);
  await expect(page.locator(".sc-tag.is-dimmed")).toHaveCount(0);
});

test("click pins a category and all resets it", async ({ page }) => {
  await button(page, "tools").click();
  await page.mouse.move(0, 0);
  await expect(button(page, "tools")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "all")).toHaveAttribute("aria-pressed", "false");
  expect(await highlighted(page)).toEqual(TOOLS);

  await button(page, "all").click();
  expect(await highlighted(page)).toEqual([]);
  await expect(page.locator(".sc-tag.is-dimmed")).toHaveCount(0);
});

test("hover previews a category, then restores the pinned one", async ({ page }) => {
  await button(page, "tools").click();
  await button(page, "database").hover();
  expect(await highlighted(page)).toEqual(DATABASE);
  await expect(button(page, "tools")).toHaveAttribute("aria-pressed", "true");

  await page.mouse.move(0, 0);
  expect(await highlighted(page)).toEqual(TOOLS);
});

test("keyboard focus previews and Enter pins", async ({ page }) => {
  await button(page, "backend").focus();
  await page.keyboard.press("Tab");
  await expect(button(page, "database")).toBeFocused();
  expect(await highlighted(page)).toEqual(DATABASE);

  await page.keyboard.press("Enter");
  await expect(button(page, "database")).toHaveAttribute("aria-pressed", "true");
});

test("shared skills belong to several categories", async ({ page }) => {
  for (const category of ["frontend", "backend"]) {
    await button(page, category).click();
    const names = await highlighted(page);
    expect(names).toEqual(expect.arrayContaining(["JavaScript", "TypeScript", "Next.js"]));
  }
});
