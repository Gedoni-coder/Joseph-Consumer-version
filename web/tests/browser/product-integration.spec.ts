import { test, expect } from "@playwright/test";

test("production entry keeps registration and excludes the screen prototype", async ({ page }) => {
  await page.route("**/api/consumer/me", route => route.fulfill({ status: 401, json: { error: "Sign in required" } }));
  await page.goto("/?review=product");
  await expect(page.getByLabel("Development Screen Navigator")).toHaveCount(0);
  await expect(page.getByText("Product design review", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Plan, Track, Manage");
  await expect(page.locator("a[href='/privacy']").first()).toBeVisible();
  await page.getByRole("button", { name: "Get started", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Make yourself at home." })).toBeVisible();
  await expect(page.getByLabel("Full name", { exact: true })).toBeVisible();
});

// SR
