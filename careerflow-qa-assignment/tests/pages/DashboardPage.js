const { BasePage } = require('./BasePage');

/**
 * DashboardPage - Post-login landing area on Careerflow.ai
 * Covers navigation to main features: Job Tracker, Resume Builder, Networking, etc.
 */
class DashboardPage extends BasePage {
  constructor(page) {
    super(page);

    // User account indicators
    this.userAvatar       = page.locator('[data-testid="user-avatar"], .user-avatar, img[alt*="avatar"]').first();
    this.welcomeHeading   = page.locator('h1, h2').filter({ hasText: /welcome|dashboard|hello/i }).first();

    // Sidebar / navigation links
    this.jobTrackerLink   = page.getByRole('link', { name: /job tracker/i });
    this.resumeBuilderLink = page.getByRole('link', { name: /resume/i });
    this.networkingLink   = page.getByRole('link', { name: /network/i });
    this.profileLink      = page.getByRole('link', { name: /profile/i });

    // Feature cards on dashboard
    this.featureCards     = page.locator('[data-testid="feature-card"], .feature-card, .card');
  }

  /**
   * Confirm the user has landed on the authenticated dashboard.
   * Uses URL pattern rather than a specific element to stay resilient.
   */
  async isAuthenticated() {
    const url = this.page.url();
    return url.includes('/dashboard') || url.includes('/home') || url.includes('/app');
  }

  async goToJobTracker() {
    await this.jobTrackerLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async goToResumeBuilder() {
    await this.resumeBuilderLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getFeatureCardCount() {
    return this.featureCards.count();
  }
}

module.exports = { DashboardPage };
