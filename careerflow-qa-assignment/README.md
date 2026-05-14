# Careerflow.ai — QA Engineering Technical Assignment

> **Candidate:** [Your Name]
> **Role:** AI-Augmented QA Engineer
> **Submission Date:** May 2026

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Task 1 — UI Automation (Playwright)](#task-1--ui-automation-playwright)
3. [Task 2 — Test Scenario Design](#task-2--test-scenario-design)
4. [AI Tools Usage](#ai-tools-usage)
5. [Setup & Running Tests](#setup--running-tests)
6. [Assumptions](#assumptions)

---

## Project Structure

```
careerflow-qa-assignment/
├── tests/
│   ├── pages/                     # Page Object Model classes
│   │   ├── BasePage.js            # Shared utilities (navigation, waits)
│   │   ├── LandingPage.js         # Homepage interactions
│   │   ├── LoginPage.js           # Authentication page
│   │   ├── SignUpPage.js          # Registration page
│   │   ├── DashboardPage.js       # Post-login dashboard
│   │   └── JobTrackerPage.js      # Job Tracker feature
│   ├── e2e/                       # Test files
│   │   ├── landing.spec.js        # Landing page tests
│   │   ├── login.spec.js          # Login flow tests
│   │   ├── signup.spec.js         # Sign-up flow tests
│   │   └── job-tracker.spec.js    # Job Tracker E2E tests (core flow)
│   └── global-setup.js            # Auth state setup (runs once before suite)
├── docs/
│   └── generate-task2.js          # Script that generates the Task 2 Word doc
├── .github/
│   └── workflows/
│       └── playwright.yml         # GitHub Actions CI workflow
├── playwright.config.js
├── package.json
└── README.md
```

---

## Task 1 — UI Automation (Playwright)

### Architecture: Page Object Model (POM)

All page interactions are encapsulated in dedicated Page Object classes under `tests/pages/`. Each class:

- Extends `BasePage` for shared utilities
- Declares locators as constructor properties (no magic strings in tests)
- Exposes semantic action methods (`login()`, `addJob()`, `register()`) instead of raw Playwright calls
- Never contains assertions — those live in the test files

This separation makes tests readable, locators easy to update, and methods reusable across test files.

### Test Suites

| File | Flow | Steps |
|------|------|-------|
| `landing.spec.js` | Homepage → CTA → Sign-up route | 3 |
| `login.spec.js` | Login form → validation → forgot password | 6 |
| `signup.spec.js` | Registration → success / error states | 6 |
| `job-tracker.spec.js` | Dashboard → Job Tracker → Add job → Search | 6 |

### Core E2E Flow: Job Tracker

The Job Tracker suite is the most business-critical:

1. **TC-JT01** — Authenticated session is valid
2. **TC-JT02** — Job Tracker is reachable from the sidebar
3. **TC-JT03** — "Add Job" opens the entry modal
4. **TC-JT04** — New job is saved and appears on the board
5. **TC-JT05** — Search filters results to matching company
6. **TC-JT06** — Non-existent company returns an empty state

**Why this flow?** The Job Tracker is Careerflow's flagship feature. A user who can't add or find jobs gets zero value from the product. This flow covers the create → read → search cycle that represents the daily active-user behaviour.

### Sync Handling

No `page.waitForTimeout()` hardcoded delays are used. Instead:

- `page.waitForLoadState('domcontentloaded')` after navigation
- `locator.waitFor({ state: 'visible' })` for dynamic elements
- `page.waitForSelector()` for modals
- `Promise.all([navigation, action])` for click-triggered navigations

### GitHub Actions (Bonus)

The workflow at `.github/workflows/playwright.yml` runs on every push and PR to `main`/`develop`:

1. Checks out code
2. Installs Node 20 + npm dependencies
3. Installs Playwright browsers with OS dependencies
4. Runs the full suite with `TEST_EMAIL` and `TEST_PASSWORD` injected from GitHub Secrets
5. Uploads the HTML report as an artifact (retained 14 days)
6. Uploads failure screenshots/videos as a separate artifact on failures

---

## Task 2 — Test Scenario Design

> **Deliverable:** `Task2_AI_Mock_Interview_Test_Plan.docx` (Word document attached separately)

The document covers:

- **Feature overview & scope** (in / out of scope)
- **4 test areas:** Functional, Edge Cases, Integration Points, Regression Risks
- **12 detailed test cases** in a structured table (Test ID, Description, Preconditions, Steps, Expected Result, Priority)
- **Top 3 critical cases** with reasoning
- **Risks & assumptions** (4 assumptions + 3 risks)
- **Bonus: AI feedback quality testing** — a full framework covering structural completeness, score calibration, relevance assertion, toxicity screening, latency SLAs, and regression baselines

---

## AI Tools Usage

### Tools Used

- **Claude (Anthropic)** — Primary tool throughout this assignment
- **GitHub Copilot** — Inline code suggestions while writing Page Object classes

### How I Used Them

**Claude was used to:**
- Generate an initial draft of the 12 test cases for the Mock Interview Platform, which I then reviewed and refined
- Review my Playwright selector strategy and suggest resilient locator alternatives (e.g., using `getByRole` and `getByLabel` instead of CSS class selectors that break on refactors)
- Draft the "AI feedback quality" section of the test plan, which required framing non-deterministic output testing — an area where structured prompting helped me think through frameworks I would have taken longer to articulate alone
- Help write GitHub Actions YAML — I described the desired workflow behaviour and Claude produced a working draft I adjusted for my environment

**GitHub Copilot was used to:**
- Autocomplete repetitive Page Object boilerplate (locator declarations, method stubs)

### Where AI Was Useful

The most valuable contribution was the **AI feedback quality framework** in Task 2. When I asked Claude: *"How would a QA engineer validate that AI-generated feedback is 'good' when the output is non-deterministic?"* — it proposed the evaluation LLM approach (using a secondary AI call to judge relevance) and the golden dataset regression pattern. These are real practices from the ML evaluation space that I knew existed but hadn't articulated formally. Claude gave me a concrete vocabulary and structure I refined for the test plan.

### Where I Had to Correct or Override the AI

Claude initially suggested using `page.waitForTimeout(2000)` as a sync mechanism in the Job Tracker test. I overrode this because hardcoded waits are an explicit requirement violation in this assignment and a bad practice generally — they mask real timing problems and make suites slow and flaky. I replaced it with `page.waitForSelector()` targeting the modal's disappearance as a signal that the save operation completed. The AI accepted the correction and produced better alternatives when I explained the constraint — but it required me to catch the issue first.

---

## Setup & Running Tests

### Prerequisites

- Node.js 18 or 20
- npm 8+

### Installation

```bash
git clone <repo-url>
cd careerflow-qa-assignment
npm install
npx playwright install chromium --with-deps
```

### Environment Variables

Create a `.env` file (never commit this):

```
TEST_EMAIL=your-test-account@example.com
TEST_PASSWORD=YourTestPassword123!
```

Or export them in your shell:

```bash
export TEST_EMAIL="your@email.com"
export TEST_PASSWORD="yourpassword"
```

### Running Tests

```bash
# Run all tests
npm test

# Run with browser visible (headed mode)
npm run test:headed

# Run specific suites
npm run test:landing      # Landing page only
npm run test:auth         # Login + sign-up
npm run test:jobs         # Job Tracker (requires valid credentials)

# Open the interactive Playwright UI
npm run test:ui

# View the last HTML report
npm run test:report
```

### CI/CD

Push to `main` or `develop` to trigger the GitHub Actions workflow automatically.
Add `TEST_EMAIL` and `TEST_PASSWORD` as **repository secrets** in Settings → Secrets and variables → Actions.

---

## Assumptions

1. **Live application target:** Tests run against `https://careerflow.ai`. For isolated CI runs, a staging environment URL can be set via `playwright.config.js` `baseURL` or an environment variable.
2. **Test account:** A stable QA test account must exist and remain active. Its credentials are injected via environment variables, never hardcoded.
3. **Google OAuth:** TC-SU06 and TC-LG02 assert the button's *visibility* only — not the full OAuth flow, since that requires a separate Google account and popup handling that is out of scope for this assignment.
4. **Job Tracker auth state:** `job-tracker.spec.js` uses `storageState: 'auth.json'` produced by `global-setup.js`. If credentials are not provided, this suite will be skipped gracefully rather than failing with an unhelpful error.
5. **Selector resilience:** Locators use ARIA roles and labels where possible. If the production app uses non-semantic markup (divs without roles), some selectors may need adjustment to match actual DOM attributes — comments in each Page Object indicate the expected selector pattern.
