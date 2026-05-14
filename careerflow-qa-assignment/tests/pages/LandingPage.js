const { BasePage } = require('./BasePage');

/**
 * LandingPage - Covers the Careerflow.ai homepage
 * Includes hero CTA, navigation links, and entry points for sign-up / log-in.
 */
class LandingPage extends BasePage {
  constructor(page) {
    super(page);

    // Primary CTA
    this.getStartedBtn  = page.getByRole('link', { name: /get started/i });
    this.signInLink     = page.getByRole('link', { name: /sign in|log in/i }).first();

    // Navigation
    this.navLogo        = page.locator('header a[href="/"], header img[alt*="Careerflow"]').first();
    this.navMenu        = page.locator('nav, header nav').first();

    // Hero section — used for visibility assertion
    this.heroHeading    = page.locator('h1').first();
  }

  async open() {
    await this.goto('/');
  }

  async clickGetStarted() {
    await this.getStartedBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickSignIn() {
    await this.signInLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async isHeroVisible() {
    return this.heroHeading.isVisible();
  }
}

module.exports = { LandingPage };
