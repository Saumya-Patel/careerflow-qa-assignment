/**
 * Test Suite: User Sign-Up Flow
 *
 * WHY THIS FLOW MATTERS:
 * Registration is the gateway to Careerflow's entire value proposition.
 * A broken sign-up = zero new users. This suite validates:
 *   1. Valid registrations succeed and redirect to the onboarding/dashboard
 *   2. Duplicate emails are caught with a meaningful error
 *   3. Weak passwords are rejected client-side before any API call
 *   4. Required fields enforce presence validation
 *   5. The Google OAuth alternative entry point is reachable
 *
 * Flow: Open sign-up → Fill form → Submit → Assert outcome
 */

const { test, expect } = require('@playwright/test');
const { SignUpPage }   = require('../pages/SignUpPage');

// Unique email per run to avoid conflicts on a real environment
const uniqueEmail = () => `qa.test+${Date.now()}@mailinator.com`;

test.describe('Sign-Up Flow', () => {
  let signUpPage;

  test.beforeEach(async ({ page }) => {
    signUpPage = new SignUpPage(page);
    await signUpPage.open();
  });

  test('TC-SU01: Sign-up form renders all required fields', async () => {
    // Gate test: if form fields are missing, subsequent tests are moot.
    await expect(signUpPage.emailInput).toBeVisible();
    await expect(signUpPage.passwordInput).toBeVisible();
    await expect(signUpPage.submitBtn).toBeVisible();
  });

  test('TC-SU02: Valid registration redirects to dashboard/onboarding', async ({ page }) => {
    await signUpPage.register({
      name: 'QA Test User',
      email: uniqueEmail(),
      password: 'SecurePass@123',
    });

    // After successful registration the user should leave the sign-up page.
    // Accept any authenticated destination: dashboard, onboarding, verification pending.
    const url = page.url();
    expect(url).not.toMatch(/signup|register/i);
  });

  test('TC-SU03: Duplicate email shows an error, not a crash', async () => {
    // Using a known-existing account email. Adjust to a seeded account in CI.
    const existingEmail = 'existing.user@careerflow.ai';

    await signUpPage.register({
      name: 'Duplicate User',
      email: existingEmail,
      password: 'SecurePass@123',
    });

    const error = await signUpPage.getErrorText();
    expect(error).toBeTruthy();
    // Error must mention the email conflict — not a generic 500 message.
    expect(error.toLowerCase()).toMatch(/email|account|already|exists/);
  });

  test('TC-SU04: Weak password is rejected with validation feedback', async () => {
    await signUpPage.fillEmail(uniqueEmail());
    await signUpPage.fillPassword('123'); // Intentionally weak
    await signUpPage.submitBtn.click();

    // The page must stay on sign-up — no redirect on bad password.
    const url = signUpPage.getURL();
    expect(url).toMatch(/signup|register/i);

    // A validation message should appear (inline or banner).
    const error = await signUpPage.getErrorText();
    expect(error.toLowerCase()).toMatch(/password|weak|character|length/);
  });

  test('TC-SU05: Submitting empty form shows required-field errors', async () => {
    await signUpPage.submitBtn.click();

    // HTML5 validation or custom errors must surface.
    const error = await signUpPage.getErrorText();
    expect(error).toBeTruthy();
  });

  test('TC-SU06: Google sign-up button is visible as an alternative', async () => {
    // Google OAuth is a primary acquisition channel — must always be rendered.
    const visible = await signUpPage.isGoogleButtonVisible();
    expect(visible).toBe(true);
  });
});
