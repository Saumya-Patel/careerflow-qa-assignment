const { BasePage } = require('./BasePage');

/**
 * SignUpPage - Covers account registration on Careerflow.ai
 * Handles form interactions, Google OAuth entry point, and validation states.
 */
class SignUpPage extends BasePage {
  constructor(page) {
    super(page);

    // Form fields
    this.nameInput          = page.getByLabel(/full name|name/i).first();
    this.emailInput         = page.getByLabel(/email/i).first();
    this.passwordInput      = page.getByLabel(/^password/i).first();

    // CTAs
    this.submitBtn          = page.getByRole('button', { name: /sign up|create account|get started/i });
    this.googleSignUpBtn    = page.getByRole('button', { name: /continue with google|sign up with google/i });
    this.signInLink         = page.getByRole('link', { name: /sign in|log in|already have/i });

    // Validation & feedback
    this.errorBanner        = page.locator('[role="alert"], .error-message, [data-testid="error"]').first();
    this.successIndicator   = page.locator('[data-testid="success"], .success-message').first();
  }

  async open() {
    await this.goto('/signup');
  }

  async fillName(name) {
    await this.nameInput.fill(name);
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  /**
   * Complete sign-up form in one call
   */
  async register({ name, email, password }) {
    await this.fillName(name);
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.submitBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getErrorText() {
    await this.errorBanner.waitFor({ state: 'visible', timeout: 5000 });
    return this.errorBanner.innerText();
  }

  async isGoogleButtonVisible() {
    return this.googleSignUpBtn.isVisible();
  }
}

module.exports = { SignUpPage };
