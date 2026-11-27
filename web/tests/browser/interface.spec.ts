import { test, expect } from "@playwright/test";
import { calculate, nigeriaDate } from "../../../backend/src/consumer/engine";
import {
  CATEGORIES,
  shiftDay,
  weekOf,
} from "../../../backend/src/consumer/progress-rules";

test("public policy pages are readable without sign-in or external fonts", async ({
  page,
}, info) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  for (const [path, title] of [
    ["privacy", "Your privacy, explained."],
    ["terms", "Clear limits. Clear expectations."],
    ["security", "How we protect your account."],
    ["support", "Help with your money plan."],
  ]) {
    await page.goto(`/${path}`);
    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Privacy and support" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      await page
        .locator("article p")
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(16);
  }
  expect(
    requests.some((url) =>
      /fonts\.(googleapis|gstatic)\.com|manrope|\.woff2?/.test(url),
    ),
  ).toBe(false);
  expect(requests.some((url) => url.includes("/api/consumer"))).toBe(false);
  await page.screenshot({
    path: info.outputPath("support.png"),
    fullPage: true,
  });
});

test("XP guidance has a readable hierarchy and works with a keyboard", async ({
  page,
}, info) => {
  const now = new Date();
  const today = nigeriaDate(now);
  const weekStart = weekOf(today);
  const user = {
    id: "visual-check",
    name: "Review",
    email: "review@example.com",
  };
  const inputs = {
    asOf: now.toISOString(),
    horizon: 30,
    daily: 100000,
    reserve: 1000000,
    planConfirmed: true,
    accounts: [
      {
        id: "cash",
        label: "Available cash",
        balance: 10000000,
        confirmedAt: now.toISOString(),
      },
    ],
    commitments: [],
  };
  await page.route("**/api/consumer/me", (r) => r.fulfill({ json: { user } }));
  await page.route("**/api/consumer/dashboard", (r) =>
    r.fulfill({
      json: {
        user,
        inputs,
        state: calculate(inputs),
        consent: true,
        requiresOnboarding: false,
        history: [],
        spending: {
          from: today,
          to: today,
          days: 0,
          count: 0,
          total: 0,
          daily: null,
        },
      },
    }),
  );
  await page.route("**/api/consumer/purchases", (r) =>
    r.fulfill({ json: { purchases: [], nextOffset: null } }),
  );
  await page.route("**/api/consumer/progress", (r) =>
    r.fulfill({
      json: {
        weekStart,
        weekEnd: shiftDay(weekStart, 6),
        total: 0,
        count: 0,
        categories: CATEGORIES.map((c) => ({ ...c, limit: null, spent: 0 })),
        xp: { totalMilli: 0, weekMilli: 0, streak: 0, checkedInToday: false },
        previous: {
          weekStart: shiftDay(weekStart, -7),
          weekEnd: shiftDay(weekStart, -1),
          total: 0,
          count: 0,
          categories: [],
          reviewed: false,
          canReview: false,
        },
      },
    }),
  );
  await page.goto("/");
  const summary = page.locator(".xp-explainer summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".xp-rules > div")).toHaveCount(4);
  await expect(
    page.getByText("Build the habit. Keep a clearer record."),
  ).toBeVisible();
  const metrics = await page
    .locator(".xp-guidance p")
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        font: parseFloat(style.fontSize),
        line: parseFloat(style.lineHeight),
        width: el.getBoundingClientRect().width,
      };
    });
  expect(metrics.font).toBeGreaterThanOrEqual(15);
  expect(metrics.line).toBeGreaterThanOrEqual(24);
  expect(metrics.width).toBeLessThan(800);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .locator(".weekly-progress")
    .screenshot({ path: info.outputPath("xp-guidance.png") });
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await page.getByRole("button", { name: "Plan", exact: true }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Food & groceries", exact: true }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath("plan.png"), fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
// SR
