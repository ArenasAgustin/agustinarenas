import { expect, test } from "@playwright/test";

const PREVIEWS = ["Webdev Tools", "Brain Games", "JS Benchmark Tool", "Url Shortener"];

for (const [path, copy] of [
  ["/", "I build and maintain web products with React, TypeScript and Laravel."],
  ["/es/", "Creo y mantengo productos web con React, TypeScript y Laravel."],
]) {
  test(`${path} hero names the main stack`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(".hero-subtitle")).toContainText(copy);
  });
}

test.describe("touch devices", () => {
  test.use({ hasTouch: true, isMobile: true });

  for (const width of [375, 1024]) {
    test(`show inline project images at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      const visible = page.locator(".proj-image:visible");
      await expect(visible).toHaveCount(PREVIEWS.length);
      for (const name of PREVIEWS) {
        const image = page.locator(".project-row", { hasText: name }).locator(".proj-image");
        // Scroll on every attempt: lazy images only load near the viewport.
        await expect
          .poll(async () => {
            await image.scrollIntoViewIfNeeded();
            return image.evaluate((element: HTMLImageElement) => element.naturalWidth);
          })
          .toBeGreaterThan(0);
      }
      await page.locator(".proj-name").first().tap();
      await expect(page.locator("#proj-preview")).toBeHidden();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    });
  }
});

test("hover devices keep the floating preview and skip inline images", async ({ page }) => {
  await page.goto("/");
  const row = page.locator(".project-row").first();
  await row.scrollIntoViewIfNeeded();
  await expect(page.locator(".proj-image:visible")).toHaveCount(0);

  await row.hover();
  await expect(page.locator("#proj-preview")).toHaveClass(/visible/);
  const loaded = await page
    .locator(".proj-image")
    .evaluateAll((images) => images.filter((image) => (image as HTMLImageElement).currentSrc).length);
  expect(loaded).toBe(0);
});
