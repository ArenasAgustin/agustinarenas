import { expect, test } from "@playwright/test";

const ORDER = ["about", "experience", "projects", "skills", "contact"];
const EMAIL = "arenasagustin7@gmail.com";

for (const path of ["/", "/es/"]) {
  test(`${path} shows projects before skills in the page and the menu`, async ({ page }) => {
    await page.goto(path);
    const ids = ORDER.map((name) => `${name}-section`);
    expect(
      await page.locator("main section[id$='-section']").evaluateAll((items) => items.map((item) => item.id)),
    ).toEqual(expect.arrayContaining(ids));
    expect(
      await page
        .locator("main section[id$='-section']")
        .evaluateAll((items, known) => items.map((item) => item.id).filter((id) => known.includes(id)), ids),
    ).toEqual(ids);
    expect(
      await page.locator('.nav-links a[href^="#"]').evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(ids.map((id) => `#${id}`));
    expect((await page.locator("main .section-num").allTextContents()).map((text) => text.trim())).toEqual([
      "[ 01 ]",
      "[ 02 ]",
      "[ 03 ]",
      "[ 04 ]",
      "[ 05 ]",
    ]);
  });

  test(`${path} footer links to LinkedIn`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator("footer").getByRole("link", { name: /LinkedIn/ });
    await expect(link).toHaveAttribute("href", "https://www.linkedin.com/in/agustin-arenas/");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
}

test("the menu marks the section in view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const current = page.locator(".nav-links a[aria-current]");
  await expect(current).toHaveCount(0);

  for (const name of ORDER) {
    await page.locator(`.nav-links a[href="#${name}-section"]`).click();
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", `#${name}-section`);
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(current).toHaveCount(0);
});

test("copies the email and confirms it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.locator("#copy-email-status")).toHaveText("Email copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(page.locator("#copy-email-status")).toHaveText("", { timeout: 4000 });
});

test("reports when the email cannot be copied", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } });
  });
  await page.goto("/es/");
  await page.getByRole("button", { name: "Copiar la dirección de correo" }).click();
  await expect(page.locator("#copy-email-status")).toHaveText("No se pudo copiar el correo");
});

test("footer and contact fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/es/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const fits = (selector: string) =>
    page.locator(selector).evaluate((element) => element.scrollWidth <= element.clientWidth);
  expect(await fits("footer")).toBe(true);
  expect(await fits("#contact-section .contact-link >> nth=0")).toBe(true);
});

for (const width of [375, 769, 800]) {
  test(`contact values stay on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#copy-email").scrollIntoViewIfNeeded();
    for (const text of [EMAIL, "github.com/ArenasAgustin"]) {
      const lines = await page.locator(".contact-val", { hasText: text }).evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return new Set([...range.getClientRects()].map((rect) => rect.top)).size;
      });
      expect(lines, text).toBe(1);
    }
  });
}

for (const [path, home] of [
  ["/privacy", "/"],
  ["/es/privacy", "/es/"],
  ["/this-route-does-not-exist", "/"],
]) {
  test(`${path} menu links lead to the home sections`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const name of ["about", "projects"]) {
      await page.goto(path);
      await page.locator(`.nav-links a[href$="#${name}-section"]`).click();
      await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).hash).toBe(`${home}#${name}-section`);
      await expect(page.locator(`#${name}-section`)).toBeInViewport();
      await expect(page.locator(".nav-links a[aria-current]")).toHaveAttribute("href", `#${name}-section`);
    }
  });
}
