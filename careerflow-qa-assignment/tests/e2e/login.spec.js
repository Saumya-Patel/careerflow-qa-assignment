/**
 * Test Suite: Login / Authentication Flow
 *
 * WHY THIS FLOW MATTERS:
 * Login is the daily entry point for every active user. A broken login =
 * complete product unavailability for the existing user base, which is
 * arguably a more severe regression than a broken sign-up.
 *
 * Covers: credential validation, error messages, forgot-password routing,
 * and XSS/injection resilience at the input layer.
 *
 * Flow: Open login page → Enter credentials → Submit → Assert result
 */

const { test, expect } = require('@playwright/test');
const { LoginPage }    = require('../pages/LoginPage');

test.describe('Login Flow', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.open();
  });

  test('TC-LG01: Login page renders with email and password fields', async () => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.signInBtn).toBeVisible();
  });

  test('TC-LG02: Invalid credentials show an error message', async () => {
    await loginPage.login({
      email: 'notauser@example.com',
      password: 'WrongPassword!99',
    });

    const error = await loginPage.getErrorText();
    expect(error).toBeTruthy();
    // Must not expose internal details — only a generic auth failure message.
    expect(error.toLowerCase()).toMatch(/invalid|incorrect|wrong|not found|credentials/);
  });

  test('TC-LG03: Empty form submission triggers validation, not a server error', async () => {
    await loginPage.signInBtn.click();

    // Page must remain on the login route.
    expect(loginPage.getURL()).toMatch(/signin|login|auth/i);

    // Some form of validation must be shown.
    const error = await loginPage.getErrorText();
    expect(error).toBeTruthy();
  });

  test('TC-LG04: Forgot password link navigates to password-reset page', async ({ page }) => {
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await loginPage.clickForgotPassword();

    const url = page.url();
    expect(url).toMatch(/forgot|reset|password/i);
  });

  test('TC-LG05: Email field rejects obviously malformed input', async ({ page }) => {
    await loginPage.fillEmail('not-an-email');
    await loginPage.fillPassword('SomePassword1!');
    await loginPage.signInBtn.click();

    // Should not leave the login page on invalid email format.
    expect(page.url()).toMatch(/signin|login|auth/i);
  });

  test('TC-LG06: Special characters in password field do not cause errors', async () => {
    // Regression guard: passwords with symbols must not break JSON parsing or
    // cause a 500 — they should simply fail authentication gracefully.
    await loginPage.login({
      email: 'test@example.com',
      password: '<script>alert(1)</script>',
    });

    const error = await loginPage.getErrorText();
    // An error message must appear — NOT a blank page or stack trace.
    expect(error).toBeTruthy();
    expect(error.toLowerCase()).not.toContain('stack');
    expect(error.toLowerCase()).not.toContain('traceback');
  });
});
