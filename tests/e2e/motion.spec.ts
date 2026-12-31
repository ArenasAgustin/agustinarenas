import { expect, test } from "@playwright/test";

test("rows with their own transition still play the reveal animation", async ({ page }) => {
  await page.goto("/");
  for (const selector of [".exp-row", ".project-row", "a.contact-link.reveal"]) {
    const row = page.locator(selector).first();
    await row.scrollIntoViewIfNeeded();
    await expect(row).toHaveClass(/visible/);
    await expect(row).toHaveCSS("animation-name", "reveal-in");
    await expect(row).toHaveCSS("opacity", "1");
  }
});

test("hero entrance plays on first load only", async ({ page }) => {
  await page.goto("/");
  for (const selector of [".hero-label", "h1", ".hero-subtitle", ".hero-ctas", ".photo-wrapper", ".photo-badge"]) {
    await expect(page.locator(`#hero ${selector}`)).toHaveCSS("animation-name", /hero-in/);
  }
  await page.locator(".lang-switch").click();
  await expect(page).toHaveURL(/\/es\/?$/);
  await expect(page.locator("#hero h1")).toHaveCSS("animation-name", "none");
});

test("mobile menu fades in and out", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("#nav-links-list");
  await expect(menu).toBeHidden();
  await expect(menu).toHaveCSS("transition-property", "opacity, transform, visibility");
  await page.locator("#menu-toggle").click();
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(menu).toHaveCSS("opacity", "0");
});

test("theme toggle and copy button cross-fade their icons", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("#icon-sun")).toHaveCSS("opacity", "0");
  await page.locator("#theme-toggle").click();
  await expect(page.locator("#icon-sun")).toHaveCSS("opacity", "1");
  await expect(page.locator("#icon-moon")).toHaveCSS("opacity", "0");

  const copy = page.locator("#copy-email");
  await copy.click();
  await expect(copy.locator(".icon-copied")).toHaveCSS("opacity", "1");
  await expect(copy.locator(".icon-copy")).toHaveCSS("opacity", "0");
  await expect(copy.locator(".icon-copy")).toHaveCSS("opacity", "1");
});

test("hero buttons shrink while pressed", async ({ page }) => {
  await page.goto("/");
  const button = page.locator(".hero-ctas .btn-ghost");
  await button.hover();
  await page.mouse.down();
  await expect(button).toHaveCSS("transform", "matrix(0.97, 0, 0, 0.97, 0, 0)");
});

test("reduced motion keeps fades and drops movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#hero h1")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".exp-row").first()).toHaveCSS("opacity", "1");
  await expect(page.locator("#icon-sun")).toHaveCSS("transform", "none");
  const menu = page.locator("#nav-links-list");
  await expect(menu).toHaveCSS("transform", "none");
  await expect(menu).toHaveCSS("transition-duration", "0.15s, 0s");
  await page.locator("#menu-toggle").click();
  await expect(menu).toBeVisible();
});

test("hero photo tilts toward the pointer and settles back", async ({ page }) => {
  await page.goto("/");
  const wrapper = page.locator(".photo-wrapper");
  const frame = page.locator(".photo-frame");
  // Wait for the entrance to end, so the photo is at rest.
  await wrapper.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const box = (await wrapper.boundingBox())!;

  await page.mouse.move(box.x + box.width - 5, box.y + 5);
  await expect(frame).toHaveCSS("transform", /^matrix3d/);
  await expect.poll(() => frame.evaluate((el) => el.style.getPropertyValue("--tilt-y"))).toMatch(/^[1-6](\.\d+)?deg$/);

  await page.mouse.move(5, 5);
  await expect.poll(() => frame.evaluate((el) => el.style.getPropertyValue("--tilt-y"))).toBe("");
});

test("hero photo stays flat with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".photo-wrapper").hover();
  await expect(page.locator(".photo-frame")).toHaveCSS("transform", "none");
});

test("project preview cross-fades between rows", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator('.project-row:not([data-preview-src=""])');
  const active = page.locator("#proj-preview img.is-active");
  const sources = await rows.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.previewSrc!));

  await rows.nth(0).hover();
  await expect(page.locator("#proj-preview")).toHaveClass(/visible/);
  await expect(active).toHaveAttribute("src", sources[0]);
  const first = (await active.elementHandle())!;

  await rows.nth(1).hover();
  await expect(active).toHaveAttribute("src", sources[1]);
  await expect(active).toHaveCSS("opacity", "1");
  // The old capture keeps its own element, so it stays visible under the new one.
  expect(await first.getAttribute("src")).toBe(sources[0]);
  await expect.poll(() => first.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
});
