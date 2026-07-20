# Algorithmic Legitimacy Survey Web Application
### Research Study by the Department of Software Engineering, Daffodil International University

A robust, full-stack, production-ready survey and analytical system built to investigate public attitudes, perceived fairness, transparency, and legitimacy of algorithm-assisted decision-making in government services (e.g., the National Scholarship and Education Benefit system in Bangladesh).

This application complies strictly with all architectural and methodological specifications requested. It features an immutable 71-item questionnaire, dynamic eligibility screening, auto-saving drafts, server-side quality diagnostics, a secure researcher dashboard, and standard SQL operations with SQLite.

---

## 🏗️ System Architecture

The application is engineered as a secure, high-performance, full-stack unified system:

1. **Frontend (Vite + React + TypeScript + Tailwind CSS)**:
   - A highly polished, single-view step coordinator using clean typography (**Space Grotesk** headings paired with **Inter** body copy and **JetBrains Mono** for alphanumeric codes).
   - Generous whitespace, eye-safe high-contrast themes, fluid responsive layouts, and accessible touch targets (44px minimum).
   - Real-time client-side validations, character count constraints, and multi-select answer guardrails (e.g., exclusive options check on Section B3).
   - Seamless background autosaving via an asynchronous API trigger that coordinates with browser transitions and page-unload events.
2. **Backend (Express + TypeScript + TSX/esbuild)**:
   - Serves both API routes and static client assets compiled in `dist/`.
   - Embedded SQLite database engine (`better-sqlite3`) for robust ACID transactions.
   - Secure HttpOnly JWT cookies to guard researchers' operations, protecting against XSS and CSRF vectors.
3. **Database (SQLite)**:
   - Persistent store using a single, durable `survey.db` file.
   - Built with relational tables (`response_sessions`, `session_answers`, `response_quality`, `admins`, `eligibility_screenouts`).
   - Structured on-conflict transaction boundaries to guarantee single-write idempotence (preventing double-submit duplicates).

---

## 📊 Questionnaire Configuration & Metrics

The survey is driven by an immutable JSON mapping structure (`src/surveyConfig.ts`):
- **Total Displayed Items**: Exactly 71 questions.
- **Main SEM Reflective Indicators**: Exactly 40 items mapped to structural constructs (Transparency, Procedural Fairness, Accountability, Privacy Protection, Performance Accuracy, Decision Control, Institutional Trust, and Compliance Intent).
- **Control Variables**: Demographics (Section O) and Optional qualitative perspectives (Section P).
- **Internal Quality Auditing**:
   - **Attention Check (QC1)**: Placed midway through the Likert-scale questions. Requires respondents to select exactly "Agree" to verify cognitive attention. Failing does *not* block submission but marks `attention_check_passed = 0` internally.
  - **Comprehension Checks (C1 & C2)**: Scored server-side without user feedback to eliminate training effects. Failing both sets `comprehension_both_incorrect = 1`.
  - **Straight-lining**: Measures response variance across the 40 Likert scales. If standard deviation (SD) of responses is exactly `0`, the record is flagged.
  - **Speed-flag**: Compares elapsed answering time against a configurable pilot threshold (default: 180 seconds).

---

## 🔒 Security & Administrative Features

- **No Public Traceability**: IP addresses, browser fingerprints, and National Identity Card records are never stored. Anonymity is guaranteed.
- **Anonymous Receipt Codes**: Upon completion, a non-identifying receipt code of format `AL-XXXX-XXXX` is generated using cryptography and displayed for participant verification.
- **Secure Dashboard (`/admin`)**:
  - Secure login protected by a server-side brute-force sliding-window rate limiter (max 5 failed attempts per 15 minutes).
  - Responsive cards compiling core operational stats: Completion rates, median completion time, quality flag tallies, and screenout aggregates.
  - Paginated respondent data grid with real-time text searches and quick quality filters.
  - Detailed response drill-down modal to view full granular answers.
- **Accredited Exports**:
  - **Submitted Answers**: Tab-delimited CSV containing complete question answers.
  - **Quality Review**: Detailed diagnostic log mapping all response quality indicators.
  - **Data Dictionary**: Fully documented CSV mapping codes, constructs, and text.
  - **Database Backup**: Hot backup trigger that streams a consistent state of the live SQLite binary directly.

---

## 🛠️ Developer Operations & Deployment

### 📋 Prerequisites
- **Node.js**: v18.x or above
- **Package Manager**: npm v9.x or above

### ⚙️ Environment Configuration (`.env`)
Create a `.env` file in the root directory (based on `.env.example`):
```env
# Server details
PORT=3000

# Private security salt
JWT_SECRET="YOUR_SUPER_SECURE_RANDOM_JWT_KEY_2026"

# Initial researcher credentials
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="AdminSecure2026!"

# Quality speed checks
SPEED_THRESHOLD_SECONDS=180
```

### ⚡ Development Server
Start the Express API and Vite dev server concurrently:
```bash
npm run dev
```

### 🧪 Automated Compliance Tests
Run the dedicated validation suite covering questionnaire, validation, scoring, and persistence rules:
```bash
npx tsx test_survey.ts
```

### 📦 Production Build & Run
Compile assets and launch the packaged server:
```bash
npm run build
npm run start
```

### 💾 Backup and Recovery
SQLite is stored in `./survey.db`.

**Automated Backup**:
To request a consistent snapshot of the live database, researchers can download the backup file directly from the Admin Dashboard or execute:
```bash
curl -u admin:AdminSecure2026! http://localhost:3000/api/admin/backup -o survey_backup_$(date +%F).db
```

**Restoration**:
To restore a backup, stop the application, copy the backup file over the active `survey.db` file, and restart:
```bash
cp survey_backup_2026-07-20.db survey.db
```

---

## 📂 Project Structure

```
├── .env.example                     # Environment variables template
├── .gitignore                       # standard project ignore paths
├── index.html                       # Base client entry page
├── metadata.json                    # Application metadata
├── package.json                     # Scripts and library specifications
├── server.ts                        # Main Express server & API routes
├── test_survey.ts                   # Automated 23-point compliance suite
├── tsconfig.json                    # TypeScript rules and paths
├── vite.config.ts                   # Vite compilation config
└── src/
    ├── App.tsx                      # Central multi-screen survey state coordinator
    ├── main.tsx                     # React client mount entry point
    ├── index.css                    # Global styling and font imports
    ├── types.ts                     # Strict TypeScript interfaces & types
    ├── db.ts                        # SQLite database schema, seeding & backup
    ├── surveyConfig.ts              # Immutable source of truth for the questionnaire
    ├── serverUtils.ts               # Core logic for CSV generator & quality indicators
    └── components/
        ├── WelcomeScreen.tsx        # Participant info & landing page
        ├── EligibilityScreen.tsx    # Screening & Consent flow
        ├── IneligibleScreen.tsx     # Exit screenout page
        ├── BackgroundScreen.tsx     # B1-B5 background variables
        ├── ScenarioScreen.tsx       # Standardized scenario & comprehension (C1-C2)
        ├── SurveyStatementsScreen.tsx # Multi-step Likert sections (D-M) & Attention QC1
        ├── DemographicsScreen.tsx   # Demographics O1-O10
        ├── OpenCommentsScreen.tsx   # Qualitative perspectives P1-P2
        ├── ReviewSubmitScreen.tsx   # Completion matrix & submission guard
        ├── CompletionScreen.tsx     # Success receipt displaying receipt code
        └── AdminPanel.tsx           # Secured researcher dashboard
```

---

## 📝 License & Contact
For inquiries regarding raw data access, code modifications, or analytical collaboration, contact the Department of Software Engineering, Daffodil International University.
