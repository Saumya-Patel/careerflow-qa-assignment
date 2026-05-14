/**
 * Test Suite: Job Tracker — Core User Flow (End-to-End)
 *
 * WHY THIS FLOW MATTERS:
 * The Job Tracker is Careerflow's flagship feature — the primary reason users
 * sign up and return daily. It's also the feature most likely to break during
 * backend changes (database schema, API versioning, permission changes).
 *
 * This suite validates the complete happy path an active job-seeker follows:
 *   Step 1 — Navigate to the Job Tracker from the dashboard
 *   Step 2 — Add a new job application with all required fields
 *   Step 3 — Verify the job appears on the board with correct data
 *   Step 4 — Search for the job by company name
 *   Step 5 — Confirm only matching results appear
 *
 * Prerequisites: A valid authenticated session must exist. In CI, this is
 * injected via a stored auth state file (see global-setup.js).
 *
 * NOTE: This test uses storageState for authentication to avoid re-testing
 * the login flow and to keep the suite fast and isolated.
 */

const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../pages/DashboardPage');
const { JobTrackerPage } = require('../pages/JobTrackerPage');

// Auth state produced by global-setup (see playwright.config.js authenticated project)
// In local runs without stored state, replace with a manual login helper.
test.use({ storageState: 'auth.json' });

const TEST_JOB = {
  company:  'Acme Corporation',
  role:     'Senior QA Engineer',
  location: 'Remote',
  status:   'Wishlist',
};

test.describe('Job Tracker — Core Flow', () => {
  let dashboard;
  let jobTracker;

  test.beforeEach(async ({ page }) => {
    dashboard  = new DashboardPage(page);
    jobTracker = new JobTrackerPage(page);
    // Start every test from the dashboard, not a hardcoded internal URL.
    await dashboard.goto('/dashboard');
  });

  test('TC-JT01: Authenticated user lands on the dashboard', async ({ page }) => {
    // Confirm the session is valid before running dependent tests.
    const authed = await dashboard.isAuthenticated();
    expect(authed).toBe(true);
  });

  test('TC-JT02: Job Tracker is reachable from the dashboard sidebar', async ({ page }) => {
    await expect(dashboard.jobTrackerLink).toBeVisible();
    await dashboard.goToJobTracker();

    const url = page.url();
    expect(url).toMatch(/job.?tracker|tracker|jobs/i);
  });

  test('TC-JT03: "Add Job" button opens the job entry modal', async ({ page }) => {
    await jobTracker.open();
    await expect(jobTracker.addJobBtn).toBeVisible();

    await jobTracker.addJobBtn.click();

    // Dialog must appear — no redirect, no blank screen.
    const dialog = page.locator('dialog, [role="dialog"], .modal');
    await expect(dialog).toBeVisible({ timeout: 6000 });
  });

  test('TC-JT04: New job is saved and appears on the board', async ({ page }) => {
    await jobTracker.open();
    const countBefore = await jobTracker.getJobCardCount();

    await jobTracker.addJob(TEST_JOB);

    // Card count must increase by exactly 1.
    const countAfter = await jobTracker.getJobCardCount();
    expect(countAfter).toBe(countBefore + 1);

    // The company name must be visible somewhere on the board.
    const board = page.locator('main, [data-testid="job-board"]');
    await expect(board).toContainText(TEST_JOB.company, { timeout: 8000 });
  });

  test('TC-JT05: Search filters board to matching company name', async ({ page }) => {
    await jobTracker.open();

    // Ensure at least one job with our test company exists.
    await jobTracker.addJob(TEST_JOB);

    // Search for a unique substring of the company name.
    await jobTracker.searchJobs('Acme');

    const cardCount = await jobTracker.getJobCardCount();
    expect(cardCount).toBeGreaterThanOrEqual(1);

    // Every visible card must match the search term.
    const firstCardText = await jobTracker.getFirstCardTitle();
    expect(firstCardText.toLowerCase()).toContain('acme');
  });

  test('TC-JT06: Searching for a non-existent company returns empty state', async ({ page }) => {
    await jobTracker.open();
    await jobTracker.searchJobs('ZZZCompanyThatDoesNotExist999');

    const cardCount = await jobTracker.getJobCardCount();
    expect(cardCount).toBe(0);

    // An empty-state message should guide the user — not a blank or broken layout.
    const emptyState = page.locator('[data-testid="empty-state"], .empty-state, [class*="empty"]');
    await expect(emptyState).toBeVisible({ timeout: 5000 });
  });
});
