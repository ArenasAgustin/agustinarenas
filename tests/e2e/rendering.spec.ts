import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const csp: string = JSON.parse(readFileSync("vercel.json", "utf8"))
  .headers.flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers)
  .find((header: { key: string }) => header.key === "Content-Security-Policy").value;

// `astro preview` ignores vercel.json, so apply the production CSP here.
for (const path of ["/", "/es/", "/cv", "/privacy"]) {
  test(`${path} loads its fonts without CSP violations or third parties`, async ({ page, baseURL }) => {
    const violations: string[] = [];
    const external: string[] = [];
    page.on("console", (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
    });
    page.on("request", (request) => {
      if (/^https?:/.test(request.url()) && !request.url().startsWith(baseURL!)) external.push(request.url());
    });
    await page.route(`**${path}`, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: { ...response.headers(), "content-security-policy": csp },
      });
    });

    await page.goto(path, { waitUntil: "load" });
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.fonts]
            .filter((font) => font.status === "loaded")
            .map((font) => font.family.replace(/["']/g, ""))
            .sort(),
        ),
      )
      .toEqual(["JetBrains Mono", "Space Grotesk"]);
    expect(violations).toEqual([]);
    expect(external).toEqual([]);
  });
}

for (const theme of ["dark", "light"]) {
  test(`solid accent buttons meet WCAG AA in ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    for (const selector of [".btn-primary", ".proj-link.demo"]) {
      const button = page.locator(selector).first();
      const contrast = () =>
        button.evaluate((element) => {
          const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
          const luminance = (color: string) => {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
              const channel = value / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const style = getComputedStyle(element);
          const [light, dark] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
          return (light + 0.05) / (dark + 0.05);
        });

      expect(await contrast(), selector).toBeGreaterThanOrEqual(4.5);
      await button.hover();
      await page.waitForTimeout(300);
      expect(await contrast(), `${selector}:hover`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("years of experience are derived from the first developer job", async ({ page }) => {
  const now = new Date();
  // First developer job started in February 2022.
  const years = now.getFullYear() - 2022 - (now.getMonth() < 1 ? 1 : 0);

  await page.goto("/");
  await expect(page.locator(".about-stats")).toContainText(`${years}+`);
  await page.goto("/cv");
  await expect(page.locator(".cv-summary")).toContainText(`${years}+ years`);
  await page.goto("/es/cv");
  await expect(page.locator(".cv-summary")).toContainText(`más de ${years} años`);
});
