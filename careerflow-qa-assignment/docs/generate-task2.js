const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, Footer, PageOrientation
} = require('docx');
const fs = require('fs');

// ─── Colour palette ─────────────────────────────────────────────────────────
const BLUE  = '1E4D8C';
const LBLUE = 'D5E3F7';
const LGRAY = 'F5F5F5';
const WHITE = 'FFFFFF';

// ─── Shared border ──────────────────────────────────────────────────────────
const b = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: b, bottom: b, left: b, right: b };

// ─── Helper: header cell ────────────────────────────────────────────────────
function hCell(text, w) {
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    shading: { fill: BLUE, type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      children: [new TextRun({ text, bold: true, color: WHITE, size: 18, font: 'Arial' })],
    })],
  });
}

// ─── Helper: data cell ──────────────────────────────────────────────────────
function dCell(text, w, shade = WHITE) {
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    shading: { fill: shade, type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      children: [new TextRun({ text: String(text), size: 18, font: 'Arial' })],
    })],
  });
}

// ─── Helper: priority cell with colour ──────────────────────────────────────
function prioCell(p, w) {
  const fill = p === 'Critical' ? 'FADADD' : p === 'High' ? 'FFF3CD' : p === 'Medium' ? 'D5E8F7' : LGRAY;
  return new TableCell({
    borders,
    width: { size: w, type: WidthType.DXA },
    shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: p, size: 18, font: 'Arial', bold: p === 'Critical' })],
    })],
  });
}

// ─── Heading helper ─────────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 180 },
    children: [new TextRun({ text, bold: true, color: BLUE, size: 36, font: 'Arial' })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BLUE, space: 4 } },
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    children: [new TextRun({ text, bold: true, color: BLUE, size: 28, font: 'Arial' })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24, font: 'Arial' })],
  });
}

function para(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 100 },
    children: [new TextRun({ text, size: 22, font: 'Arial', ...opts })],
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: 'Arial' })],
  });
}

function spacer() {
  return new Paragraph({ children: [new TextRun('')], spacing: { before: 60, after: 60 } });
}

// ─── Test case table data ────────────────────────────────────────────────────
const testCases = [
  {
    id: 'TC-MI-01',
    desc: 'Generate interview questions for a given job role and level',
    pre: 'User logged in; job title "Product Manager" and level "Senior" selected',
    steps: '1. Open Mock Interview\n2. Select role + level\n3. Click "Start Interview"\n4. Verify questions load',
    expected: 'Minimum 5 relevant, role-specific questions appear within 5 s',
    priority: 'Critical',
  },
  {
    id: 'TC-MI-02',
    desc: 'AI feedback is returned after answer submission',
    pre: 'TC-MI-01 passed; user on active interview session',
    steps: '1. Type a 50+ word answer\n2. Click "Submit Answer"\n3. Wait for AI response',
    expected: 'Feedback panel appears with score, strengths, and improvement areas within 15 s',
    priority: 'Critical',
  },
  {
    id: 'TC-MI-03',
    desc: 'Session progress is saved and visible in history',
    pre: 'User completes a full 5-question session',
    steps: '1. Complete session\n2. Navigate to "My Progress"\n3. Locate session record',
    expected: 'Session appears with date, role, overall score, and per-question breakdown',
    priority: 'Critical',
  },
  {
    id: 'TC-MI-04',
    desc: 'Empty answer submission is blocked with validation message',
    pre: 'Active interview session open',
    steps: '1. Leave answer text area blank\n2. Click "Submit Answer"',
    expected: 'Inline validation error: "Please enter an answer before submitting"',
    priority: 'High',
  },
  {
    id: 'TC-MI-05',
    desc: 'Very short answer (< 10 words) triggers a low-effort warning',
    pre: 'Active interview session open',
    steps: '1. Enter 5-word answer\n2. Click "Submit Answer"',
    expected: 'Warning shown: "Your answer is very short; detailed answers get better feedback"',
    priority: 'High',
  },
  {
    id: 'TC-MI-06',
    desc: 'Extremely long answer (> 2000 words) is handled gracefully',
    pre: 'Active interview session open',
    steps: '1. Paste 2500-word answer\n2. Submit',
    expected: 'System either truncates with notice OR processes without error; no timeout/crash',
    priority: 'High',
  },
  {
    id: 'TC-MI-07',
    desc: 'Answer in non-English language returns meaningful feedback',
    pre: 'Active interview session; language setting not restricted',
    steps: '1. Submit answer in Spanish\n2. Observe feedback',
    expected: 'Feedback is returned (may be in English) without error; no crash or empty panel',
    priority: 'Medium',
  },
  {
    id: 'TC-MI-08',
    desc: 'Progress chart shows improvement trend across multiple sessions',
    pre: 'User has completed 3+ sessions with varying scores',
    steps: '1. Go to "My Progress"\n2. Open chart view',
    expected: 'Line or bar chart renders correctly with accurate score data per session',
    priority: 'High',
  },
  {
    id: 'TC-MI-09',
    desc: 'Session timer counts down and auto-submits at expiry',
    pre: 'Feature flag "timed-session" enabled; timer set to 2 min',
    steps: '1. Start timed session\n2. Do not submit answer\n3. Wait for timer to expire',
    expected: 'Answer auto-submitted at 0:00; system processes with a "time expired" annotation',
    priority: 'Medium',
  },
  {
    id: 'TC-MI-10',
    desc: 'Network interruption during answer submission shows recoverable error',
    pre: 'Active session; DevTools network throttling to "Offline"',
    steps: '1. Submit answer with network offline\n2. Restore network\n3. Retry',
    expected: 'Error toast shown; answer preserved in form; retry succeeds without data loss',
    priority: 'High',
  },
  {
    id: 'TC-MI-11',
    desc: 'Concurrent API calls do not produce duplicate feedback panels',
    pre: 'Active session with slow network (3G throttle)',
    steps: '1. Click "Submit" twice rapidly\n2. Wait for response',
    expected: 'Exactly one feedback panel rendered; no duplicate entries in history',
    priority: 'High',
  },
  {
    id: 'TC-MI-12',
    desc: 'XSS payload in answer field is sanitised before display',
    pre: 'Active session',
    steps: '1. Enter <script>alert(1)</script> as answer\n2. Submit',
    expected: 'Script tag is not executed; displayed as plain text or stripped; no alert fires',
    priority: 'Critical',
  },
];

// ─── Column widths (total = 9360 DXA for US Letter 1" margins) ──────────────
const COL = [900, 1500, 1500, 1800, 1960, 900]; // sum = 8560; adjust below
// Recalculate to sum exactly to 9360
const COL2 = [800, 1700, 1700, 2000, 2260, 800]; // sum = 9260
const COL3 = [800, 1700, 1600, 2100, 2260, 900]; // 9360

function buildTestTable(cases) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      hCell('Test ID',      COL3[0]),
      hCell('Description',  COL3[1]),
      hCell('Preconditions',COL3[2]),
      hCell('Steps',        COL3[3]),
      hCell('Expected Result', COL3[4]),
      hCell('Priority',     COL3[5]),
    ],
  });

  const dataRows = cases.map((tc, i) => new TableRow({
    children: [
      dCell(tc.id,       COL3[0], i % 2 === 0 ? WHITE : LGRAY),
      dCell(tc.desc,     COL3[1], i % 2 === 0 ? WHITE : LGRAY),
      dCell(tc.pre,      COL3[2], i % 2 === 0 ? WHITE : LGRAY),
      dCell(tc.steps,    COL3[3], i % 2 === 0 ? WHITE : LGRAY),
      dCell(tc.expected, COL3[4], i % 2 === 0 ? WHITE : LGRAY),
      prioCell(tc.priority, COL3[5]),
    ],
  }));

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: COL3,
    rows: [headerRow, ...dataRows],
  });
}

// ─── Assemble document ──────────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '\u2022',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      {
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal',
        run: { size: 36, bold: true, font: 'Arial', color: BLUE },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 },
      },
      {
        id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal',
        run: { size: 28, bold: true, font: 'Arial', color: BLUE },
        paragraph: { spacing: { before: 280, after: 120 }, outlineLevel: 1 },
      },
      {
        id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal',
        run: { size: 24, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 },
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
      },
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: 'AI Mock Interview Platform — Test Plan  |  Page ', size: 18, font: 'Arial', color: '888888' }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: 'Arial', color: '888888' }),
            new TextRun({ text: ' of ', size: 18, font: 'Arial', color: '888888' }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: 'Arial', color: '888888' }),
          ],
        })],
      }),
    },
    children: [
      // ── Cover ──────────────────────────────────────────────────────────
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1440, after: 240 },
        children: [new TextRun({ text: 'Careerflow.ai', bold: true, size: 52, color: BLUE, font: 'Arial' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: 'AI Mock Interview Platform', size: 36, font: 'Arial' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 480 },
        children: [new TextRun({ text: 'Test Plan & Scenario Design', bold: true, size: 28, font: 'Arial' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'QA Engineering Technical Assignment — Task 2', size: 22, color: '555555', font: 'Arial' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 1440 },
        children: [new TextRun({ text: `Prepared: ${new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' })}`, size: 20, color: '888888', font: 'Arial' })],
      }),

      // ── 1. Feature Overview ────────────────────────────────────────────
      h1('1. Feature Overview'),
      para('The AI Mock Interview Platform allows Careerflow users to:'),
      bullet('Select a target job role and seniority level'),
      bullet('Receive dynamically generated, role-specific interview questions'),
      bullet('Submit answers and receive AI-generated structured feedback (score, strengths, areas to improve)'),
      bullet('Track performance improvement across sessions over time'),
      spacer(),

      // ── 2. Scope ──────────────────────────────────────────────────────
      h1('2. Scope of Testing'),

      h2('2.1 In Scope'),
      bullet('Question generation — correctness, relevance, variety'),
      bullet('Answer submission — input validation, character limits, special characters'),
      bullet('AI feedback — response time, structure, content quality'),
      bullet('Progress tracking — data persistence, chart accuracy, historical session access'),
      bullet('Session management — timed sessions, auto-save, resume interrupted session'),
      bullet('Security — XSS, SQL injection via input fields, auth boundary enforcement'),
      bullet('Integration — LLM API, Job Tracker data sync, user profile data'),
      spacer(),

      h2('2.2 Out of Scope'),
      bullet('Model training or fine-tuning of the underlying LLM'),
      bullet('Payment or subscription gating (separate billing test plan)'),
      bullet('Accessibility / WCAG compliance (separate a11y sprint)'),
      spacer(),

      // ── 3. Test Areas ─────────────────────────────────────────────────
      h1('3. Test Areas'),

      h2('3.1 Functional Testing'),
      bullet('Happy path: user completes full session end-to-end'),
      bullet('Question generation for each supported role category'),
      bullet('Feedback rendering: all required fields (score, strengths, improvements) present'),
      bullet('Progress dashboard: session count, average score, trend chart'),
      bullet('Session persistence: refreshing mid-session does not lose data'),
      spacer(),

      h2('3.2 Edge Cases'),
      bullet('Empty answer submission'),
      bullet('Answer with only whitespace / newlines'),
      bullet('Answer shorter than 10 words (low-effort detection)'),
      bullet('Answer exceeding 2000 words (context window boundary)'),
      bullet('Answer in a non-English language'),
      bullet('Special characters and XSS payloads in the answer field'),
      bullet('Rapid double-click on "Submit" (deduplication)'),
      bullet('Session started on mobile viewport (responsive layout)'),
      spacer(),

      h2('3.3 Integration Points'),
      bullet('LLM API (OpenAI / Anthropic): latency, error codes, rate limiting'),
      bullet('Job Tracker: role auto-populated when entering mock interview from a job card'),
      bullet('User profile: experience level used to calibrate question difficulty'),
      bullet('Analytics / telemetry: session events fired correctly'),
      bullet('Notifications: session completion email / in-app notification'),
      spacer(),

      h2('3.4 Regression Risk Areas'),
      bullet('Authentication middleware — any change could block access to the feature'),
      bullet('Resume / profile data pipeline — AI uses profile data for personalisation'),
      bullet('Dashboard routing — new routes must not break existing navigation'),
      bullet('LLM prompt changes — even small prompt edits can drastically shift output quality'),
      bullet('Rate limiting logic — too aggressive = poor UX; too lenient = cost overrun'),
      spacer(),

      // ── 4. Test Cases ─────────────────────────────────────────────────
      h1('4. Detailed Test Cases'),
      spacer(),
      buildTestTable(testCases),
      spacer(),

      // ── 5. Critical Cases ─────────────────────────────────────────────
      h1('5. Top 3 Critical Test Cases'),

      h2('TC-MI-01 — Question Generation'),
      para('WHY CRITICAL: This is the feature entry point. If questions do not load, the entire flow is broken for 100% of users. It also validates the LLM API integration, role-mapping logic, and the frontend rendering pipeline in a single test. A failure here blocks all downstream testing.'),
      spacer(),

      h2('TC-MI-02 — AI Feedback Returned After Submission'),
      para('WHY CRITICAL: Feedback is the core value proposition of the feature — it is why users practice. A failure means the feature delivers zero value even when question generation works. It is also the most complex integration point (user answer → backend → LLM → structured response → UI rendering), so it is the highest-risk regression surface.'),
      spacer(),

      h2('TC-MI-12 — XSS Payload Sanitisation'),
      para('WHY CRITICAL: The answer text field accepts free-form user input that is sent to an AI model and rendered back to the user. Without proper sanitisation this is a direct XSS vector. In a multi-user environment (team/enterprise plans), stored XSS via the progress history could affect other users\' browsers — a data breach risk.'),
      spacer(),

      // ── 6. Risks & Assumptions ────────────────────────────────────────
      h1('6. Risks & Assumptions'),

      h2('6.1 Assumptions Made (Absence of Full PRD)'),
      bullet('The AI feedback is structured (score 0-100, strengths list, improvements list) — not free-form text. If free-form, the entire feedback validation approach changes.'),
      bullet('Sessions are stored server-side and tied to the user\'s account, not browser localStorage. If client-only, progress persistence tests need a completely different approach.'),
      bullet('A "session" consists of a fixed number of questions (assumed 5). If dynamically determined, test case preconditions need revision.'),
      bullet('The feature will be progressively rolled out (feature flag) — assumed the flag can be enabled in the test environment independently of production.'),
      spacer(),

      h2('6.2 Identified Risks'),
      bullet('LLM Non-Determinism: The AI may generate different questions and feedback on every run, making exact-match assertions unreliable. Tests must assert on structure and score range, not specific content.'),
      bullet('Rate Limiting Costs: Running the full suite against a real LLM endpoint in CI will incur API costs and may hit rate limits. A mock LLM server should be used for all non-exploratory automated runs.'),
      bullet('Latency Variance: AI response times can spike from 2 s to 20+ s. Playwright\'s default 30 s timeout may be insufficient; specific AI response assertions need custom timeouts.'),
      spacer(),

      // ── 7. AI Feedback Quality ────────────────────────────────────────
      h1('7. Testing AI Feedback Quality'),

      h2('7.1 What Does "Good AI Output" Mean in a QA Context?'),
      para('Since AI output is non-deterministic, traditional pass/fail assertions on content are insufficient. Instead, QA must define and verify properties of good output:'),
      spacer(),

      h3('Structural Completeness'),
      para('Every feedback response must contain all required fields: a numeric score (0-100), at least one "strength" item, and at least one "improvement" item. This is verifiable with a schema validator against the API response JSON.'),
      spacer(),

      h3('Score Calibration'),
      para('Submit controlled "golden answers" (pre-written expert-level answers) and "poor answers" (vague, one-sentence responses). A well-calibrated model should score expert answers 80+ and poor answers below 40. Run these as regression tests after every prompt change.'),
      spacer(),

      h3('Relevance Assertion'),
      para('Use a secondary AI call (evaluation LLM) to judge whether the feedback is relevant to the submitted answer and question. Prompt: "Given this question and this answer, is the following feedback relevant? Reply YES or NO." Flag responses where the evaluator returns NO more than 5% of the time across a 100-sample batch.'),
      spacer(),

      h3('Toxicity & Bias Screening'),
      para('Run feedback text through a content moderation API (e.g., OpenAI Moderation endpoint or Perspective API). Feedback should never be discouraging, discriminatory, or personally critical. Gate CI on a zero-toxicity policy.'),
      spacer(),

      h3('Latency SLA'),
      para('Instrument response time for every AI call. Define an SLA: P50 < 5 s, P95 < 12 s, P99 < 20 s. Automated load tests (k6 or Locust) should verify these under realistic concurrent user load.'),
      spacer(),

      h3('Regression Baseline'),
      para('Maintain a "golden dataset" — 50 curated question/answer pairs with human-reviewed feedback scores. After every LLM prompt change or model version bump, re-run the full dataset and compare. Alert if mean score deviation exceeds ±10 points vs. the baseline.'),
      spacer(),

      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 720 },
        children: [new TextRun({ text: '— End of Test Plan —', size: 20, color: '888888', font: 'Arial', italics: true })],
      }),
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/mnt/user-data/outputs/Task2_AI_Mock_Interview_Test_Plan.docx', buf);
  console.log('Document written successfully.');
});
