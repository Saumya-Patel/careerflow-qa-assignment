/**
 * global-setup.js
 *
 * Runs once before the entire test suite. Creates an authenticated browser
 * session and saves it to auth.json so individual tests can skip the login flow.
 *
 * This pattern:
 *  - Speeds up the suite (one login instead of N)
 *  - Keeps login tests isolated from feature tests
 *  - Mirrors real CI/CD patterns for stateful Playwright suites
 *
 * Usage: Playwright automatically runs this file when configured in playwright.config.js
 * Set env vars: TEST_EMAIL and TEST_PASSWORD before running.
 */

const { chromium } = require('@playwright/test');

module.exports = async function globalSetup() {
  const email    = process.env.TEST_EMAIL    || 'qa.user@careerflow-test.ai';
  const password = process.env.TEST_PASSWORD || 'TestPassword@123';

  const browser = await chromium.launch();
  const page    = await browser.newPage();

  await page.goto('https://careerflow.ai/signin');
  await page.waitForLoadState('domcontentloaded');

  // Fill credentials
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).click();

  // Wait until we're past the login page
  await page.waitForURL(/dashboard|home|app/, { timeout: 15000 });

  // Persist cookies + localStorage for all subsequent tests
  await page.context().storageState({ path: 'auth.json' });
  await browser.close();

  console.log('✅ Global auth state saved to auth.json');
};
