import { test, expect } from '@playwright/test';

test.describe('ElectionGuide Full User Journey', () => {
  test.describe.configure({ mode: 'serial' });
  const testPassword = 'password123';
  const testName = 'Playwright Tester';
  const sharedEmail = `shared_${Date.now()}@demo.com`;

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('Step 1: Register and reach learn screen', async ({ page }) => {
    await page.goto('/#/auth');
    await page.click('button[data-mode="register"]');
    await page.fill('#auth-name', testName);
    await page.fill('#auth-email', sharedEmail);
    await page.fill('#auth-password', testPassword);
    await page.click('button:has-text("Create Account")');
    
    await expect(page).toHaveURL(/.*#\/onboarding/, { timeout: 10000 });
    await page.click('h3:has-text("Student")');
    await expect(page).toHaveURL(/.*#\/learn/);
    await expect(page.locator('#learn-card h2')).toBeVisible();
  });

  test('Step 2: Detect duplicate email', async ({ page }) => {
    await page.goto('/#/auth');
    await page.click('button[data-mode="register"]');
    await page.fill('#auth-name', 'Duplicate');
    await page.fill('#auth-email', sharedEmail); // Already registered in Step 1
    await page.fill('#auth-password', 'any-password');
    await page.click('button:has-text("Create Account")');

    const errorMsg = page.locator('#auth-error');
    await expect(errorMsg).toBeVisible();
    await expect(errorMsg).toHaveText(/already registered|Error/i);
  });

  test('Step 3: Handle invalid login', async ({ page }) => {
    await page.goto('/#/auth');
    await page.click('button[data-mode="login"]');
    await page.fill('#auth-email', 'nonexistent@demo.com');
    await page.fill('#auth-password', 'wrongpass');
    await page.keyboard.press('Enter'); // Use Enter instead of clicking to avoid spinner overlap

    const errorMsg = page.locator('#auth-error');
    // toHaveText will wait for the element and retry until the text matches
    await expect(errorMsg).toHaveText(/Invalid email or password/i, { timeout: 10000 });
  });
});
