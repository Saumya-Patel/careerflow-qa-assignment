/**
 * BasePage - Foundation class for all Page Objects
 * Provides shared utilities: navigation, element waiting, and common assertions.
 */
class BasePage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a path relative to baseURL
   */
  async goto(path = '/') {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Wait for an element to be visible (no hardcoded waits)
   */
  async waitForVisible(selector, timeout = 10000) {
    await this.page.waitForSelector(selector, { state: 'visible', timeout });
  }

  /**
   * Wait for navigation to complete after an action
   */
  async waitForNavigation(action) {
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      action(),
    ]);
  }

  /**
   * Get current page URL
   */
  getURL() {
    return this.page.url();
  }

  /**
   * Get page title
   */
  async getTitle() {
    return this.page.title();
  }
}

module.exports = { BasePage };
