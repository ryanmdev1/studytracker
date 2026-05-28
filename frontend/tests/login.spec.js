// For tests not reqiuring authentication (testing actual login page)

const { test, expect } = require("@playwright/test");

test("login screen loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#authScreen")).toBeVisible();
  await expect(page.locator("#loginForm")).toBeVisible();
});

test("valid login works", async ({ page }) => {
  await page.goto("/");
  await page.fill("#loginEmail", "demo@studytrack.com");
  await page.fill("#loginPassword", "studytrack");
  await page.click('#loginForm button[type="submit"]');

  await expect(page.locator("#appRoot")).toBeVisible();
});

test("invalid login shows error", async ({ page }) => {
  await page.goto("/");
  await page.fill("#loginEmail", "wrong@example.com");
  await page.fill("#loginPassword", "wrongpass");
  await page.click('#loginForm button[type="submit"]');

  await expect(page.locator("#loginMessage")).toContainText("Invalid login");
});