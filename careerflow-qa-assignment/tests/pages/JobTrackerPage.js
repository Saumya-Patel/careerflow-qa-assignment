const { BasePage } = require('./BasePage');

/**
 * JobTrackerPage - Core job application tracking feature of Careerflow.ai
 * Covers adding jobs, changing statuses, and filtering the board.
 */
class JobTrackerPage extends BasePage {
  constructor(page) {
    super(page);

    // Board entry point
    this.addJobBtn        = page.getByRole('button', { name: /add job|new job|\+ job/i });
    this.jobCards         = page.locator('[data-testid="job-card"], .job-card, .kanban-card');

    // Add-job modal / form
    this.companyInput     = page.getByLabel(/company/i).first();
    this.roleInput        = page.getByLabel(/role|position|title/i).first();
    this.locationInput    = page.getByLabel(/location/i).first();
    this.statusSelect     = page.getByLabel(/status/i).first();
    this.saveJobBtn       = page.getByRole('button', { name: /save|add|submit/i });

    // Kanban columns
    this.wishlistColumn   = page.locator('[data-column="wishlist"], [data-status="wishlist"]').first();
    this.appliedColumn    = page.locator('[data-column="applied"], [data-status="applied"]').first();
    this.interviewColumn  = page.locator('[data-column="interview"], [data-status="interview"]').first();

    // Search / filter
    this.searchInput      = page.getByPlaceholder(/search/i).first();

    // Success toast
    this.successToast     = page.locator('[role="status"], .toast, [data-testid="toast"]').first();
  }

  async open() {
    await this.goto('/dashboard/job-tracker');
  }

  async openAddJobModal() {
    await this.addJobBtn.click();
    // Wait for modal/panel to appear
    await this.page.waitForSelector('dialog, [role="dialog"], .modal', { state: 'visible', timeout: 8000 });
  }

  async addJob({ company, role, location = '', status = 'Wishlist' }) {
    await this.openAddJobModal();
    await this.companyInput.fill(company);
    await this.roleInput.fill(role);
    if (location) await this.locationInput.fill(location);
    if (status) await this.statusSelect.selectOption({ label: status });
    await this.saveJobBtn.click();
    // Wait for modal to close — indicates save succeeded
    await this.page.waitForSelector('dialog, [role="dialog"], .modal', { state: 'hidden', timeout: 8000 });
  }

  async getJobCardCount() {
    return this.jobCards.count();
  }

  async searchJobs(query) {
    await this.searchInput.fill(query);
    // Wait for list to settle after debounce
    await this.page.waitForTimeout(500);
  }

  async getFirstCardTitle() {
    const first = this.jobCards.first();
    await first.waitFor({ state: 'visible' });
    return first.innerText();
  }
}

module.exports = { JobTrackerPage };
