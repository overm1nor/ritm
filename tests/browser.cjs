const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.DEMO_BASE || "http://127.0.0.1:34729/";
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
  });
  try {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        timezoneId: "Europe/Moscow",
      });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
      });
      await page.clock.setFixedTime(new Date("2026-12-23T07:00Z"));
      await page.goto(base);
      await page.getByRole("heading", { name: "Дневник для студентов колледжа" }).waitFor();
      assert.equal(await page.locator("details.archive-details").getAttribute("open"), null);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.getByRole("link", { name: "Открыть веб-демо", exact: true }).click();
      await page.waitForURL(base + "demo/");
      await page.goto(base + "#wardrobe");
      await page.locator("details.archive-details[open]").waitFor();
      const outfit = page.getByRole("button", { name: "Хакер", exact: true });
      await outfit.click();
      assert.equal(await outfit.getAttribute("aria-pressed"), "true");
      assert.ok(await page.locator('[data-outfit-preview="2"]').isVisible());
      await page.goto(base + "demo/");
      await page
        .getByText("Программирование", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      if (width === 390) {
        await page
          .getByRole("button", { name: "Оценки", exact: true })
          .last()
          .click();
        await page
          .locator(".subject-card:visible")
          .filter({ hasText: /[1-5],[0-9]/ })
          .first()
          .click();
        await page.locator("#marksDialog[open] .mark-row").first().waitFor();
        assert.equal(await page.locator("#marksList .mark-row").count(), 10);
        await page.locator("#marksClose").click();
      }
      await page.locator("#demoScenario").evaluate((select) => {
        select.value = "Сессия";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      assert.equal(
        await page.evaluate(() => window.ritmGroupStatus("2026-12-23")?.status),
        "Сессия",
      );
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await page.context().setOffline(true);
      await page.reload();
      await page.waitForFunction(
        () => window.ritmGroupStatus?.("2026-12-23")?.status === "Сессия",
      );
      assert.deepEqual(errors, []);
      console.log("OK", width, "px, offline reload");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
