/**
 * Test Suite: Landing Page & Navigation
 *
 * WHY THIS FLOW MATTERS:
 * The landing page is the first touchpoint for every new user. If the hero CTA
 * is broken, sign-up links are missing, or navigation is non-functional, the
 * entire acquisition funnel collapses. These tests guard the top-of-funnel UX.
 *
 * Flow: Open homepage → Validate hero content → Verify CTAs → Navigate to sign-up
 */

const { test, expect } = require('@playwright/test');
const { LandingPage } = require('../pages/LandingPage');
const { SignUpPage }  = require('../pages/SignUpPage');

test.describe('Landing Page', () => {
  let landingPage;

  test.beforeEach(async ({ page }) => {
    landingPage = new LandingPage(page);
    await landingPage.open();
  });

  test('TC-L01: Page loads with visible hero heading', async () => {
    // The page title and at least one H1 must render — if this fails,
    // the entire page is likely broken (JS error, 404, blank render).
    const title = await landingPage.getTitle();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);

    const heroVisible = await landingPage.isHeroVisible();
    expect(heroVisible).toBe(true);
  });

  test('TC-L02: "Get Started" CTA is present and clickable', async ({ page }) => {
    // The primary acquisition CTA must be visible above the fold.
    await expect(landingPage.getStartedBtn).toBeVisible();

    await landingPage.clickGetStarted();

    // After clicking, we expect to land on a sign-up or registration page.
    const url = page.url();
    expect(url).toMatch(/signup|register|onboard|get-started/i);
  });

  test('TC-L03: Sign-in navigation link is accessible', async ({ page }) => {
    // Returning users must be able to reach the login page from the homepage.
    await expect(landingPage.signInLink).toBeVisible();

    await landingPage.clickSignIn();

    const url = page.url();
    expect(url).toMatch(/signin|login|auth/i);
  });
});
