const { BasePage } = require('./BasePage');

/**
 * LoginPage - Covers authentication on Careerflow.ai
 * Supports credential login, error state assertions, and Google OAuth entry.
 */
class LoginPage extends BasePage {
  constructor(page) {
    super(page);

    // Form fields
    this.emailInput       = page.getByLabel(/email/i).first();
    this.passwordInput    = page.getByLabel(/password/i).first();

    // Actions
    this.signInBtn        = page.getByRole('button', { name: /sign in|log in/i });
    this.googleSignInBtn  = page.getByRole('button', { name: /continue with google|sign in with google/i });
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    this.signUpLink       = page.getByRole('link', { name: /sign up|create account/i });

    // Feedback
    this.errorMessage     = page.locator('[role="alert"], .error-message, [data-testid="error"]').first();
  }

  async open() {
    await this.goto('/signin');
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  async login({ email, password }) {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.signInBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getErrorText() {
    await this.errorMessage.waitFor({ state: 'visible', timeout: 5000 });
    return this.errorMessage.innerText();
  }

  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { LoginPage };
