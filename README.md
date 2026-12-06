# Smart Expense Tracker (v2.0.0)

A full-stack, security-hardened personal finance & expense analysis application built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, **Node.js**, **Express**, and **MongoDB** (with automatic zero-config **Standalone Local Storage** fallback and a **Windows `.exe` desktop installer**).

---

## Key Features

### Financial Management
- **Interactive Dashboard** — Monthly/yearly switcher, quick-add Expense & Income modals, summary KPIs (Income, Expenses, Balance, Monthly Budget, Remaining Budget), recent transactions, savings goals snapshot, and 4 interactive charts.
- **Expense Tracking** — Full CRUD, multi-column sorting, search, category & payment-method filters, date-range filtering, multi-select bulk delete, **CSV Import** (with template download & row validation), and formula-safe **CSV Export**.
- **Income Management** — Full CRUD, search, source filtering (`Salary`, `Part-time`, `Freelance`, `Scholarship`, `Business`, `Other`), bulk delete, and CSV export.
- **Budget Planning** — Category-wise monthly budgets, month/year selector, **Copy Previous Month** budgets, Budget vs Actual bar chart, and live warning banners at ≥85% and ≥100% usage.
- **Recurring Transactions** — Automate `daily`, `weekly`, `monthly`, or `yearly` expenses and income rules with pause/resume controls and one-click **Process Due Now** execution.
- **Savings Goals** — Create target goals (`Emergency Fund`, `Tech`, `Travel`, etc.), track progress bars and target dates, and record incremental fund contributions.
- **Financial Analysis & Smart Insights** — Category breakdown, payment method analytics, weekday vs weekend spending comparison, daily spending trends, 12-month cashflow comparison, and rule-based financial recommendations.
- **Reports** — Current Month, Previous Month, or Custom Date Range reports with Print/PDF styling (`window.print()`) and formula-safe CSV downloads.
- **Profile & Settings** — Display name updates, multi-currency formatting (`INR ₹`, `USD $`, `EUR €`, `GBP £`), Light/Dark/System theme switching, password change with current-password verification, one-click sample data loader, and full JSON account backup export.

### UI/UX & Accessibility Enhancements
- **System-aware Dark / Light / System Theme** with zero-FOUC initialization (`public/theme-init.js` + `<meta name="color-scheme">`).
- **Native Top-Layer `<dialog>` Modals, Confirmations & Mobile Drawer** with `Esc` dismissal, backdrop click dismissal, and safe initial focus.
- **Accessible Forms & Tables** with explicit `<label>` associations, `autocomplete` hints, password visibility toggles (`aria-pressed`), password strength meter, `aria-sort` table headers, and `aria-live` notifications.
- **Modular Multi-File Architecture** across `src/`, `server/`, and `electron/` for straightforward debugging and maintenance.

---

## Security Hardening

- **HTTP Security Headers** via `helmet` (strict CSP, `X-Content-Type-Options: nosniff`, `frame-ancestors: 'none'`, `x-powered-by` disabled).
- **CORS Allowlist** permitting only configured origins and localhost/desktop origins.
- **Rate Limiting** (`express-rate-limit`) on `/api/auth/*` and `/api/*`.
- **NoSQL Injection & Prototype Pollution Defense** (`sanitizeObject` strips `$`-prefixed keys, `.` keys, `__proto__`, `constructor`, `prototype`).
- **ReDoS Prevention** (`escapeRegex` escapes all regex metacharacters and bounds search query length).
- **Strict Input & ID Validation** (`24`-hex ObjectId checks, finite positive number validation, enum allowlists, bounded integer pagination/limits, and `sortBy` allowlisting).
- **CSV Formula Injection Protection (CWE-1236)** neutralizing leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters on export.
- **Safe File Uploads** (`multer` memory storage, 2 MB limit, CSV-only filter).
- **JWT (`HS256`) + bcryptjs** password hashing (max 72-byte password guard, persistent auto-generated cryptographic secret when `JWT_SECRET` is omitted locally).
- **Dependency Audit** — `0` vulnerabilities in `server/` and frontend runtime dependencies.

---

## Modular Project Structure

```text
smartexpensetracker-main/
├── electron/                   # Desktop wrapper for Windows .exe packaging
│   ├── main.cjs                # Boots embedded Express server + BrowserWindow
│   └── preload.cjs             # Context-isolated preload bridge
├── installer/                  # Standalone Windows installer & build scripts
│   ├── INSTALLER_GUIDE.md      # Installation & rebuild instructions
│   ├── build-installer.bat     # One-click Windows installer build script
│   ├── Smart Expense Tracker Setup 2.0.0.exe   # Built locally via npm run dist:win
│   └── win-unpacked/           # Portable unpacked .exe folder (built locally)
├── public/
│   └── theme-init.js           # Zero-FOUC theme initializer (CSP-compliant)
├── server/
│   ├── config/
│   │   ├── env.js              # Environment config & JWT secret management
│   │   └── db.js               # MongoDB + Standalone Local Store connector
│   ├── controllers/            # Thin HTTP request/response handlers
│   ├── middleware/
│   │   ├── auth.js             # JWT verification & token signing
│   │   ├── security.js         # Helmet, CORS, rate limiters, sanitizer
│   │   ├── validate.js         # ID, number, date, regex, CSV validators
│   │   └── errorHandler.js     # Centralized 404 & error handler
│   ├── models/                 # Mongoose schemas (User, Expense, Income, Budget, Recurring, Goal)
│   ├── routes/                 # Express routers
│   ├── services/               # Business logic (analytics, insights, csv, recurring, seed)
│   ├── storage/
│   │   ├── localStore.js       # Atomic JSON file storage engine
│   │   └── repository.js       # Unified MongoDB / LocalStore repository
│   ├── tests/                  # Vitest + Supertest security & API tests
│   ├── app.js                  # Express app factory
│   ├── server.js               # Server entrypoint
│   └── seed.js                 # Demo dataset seeder
├── src/
│   ├── components/
│   │   ├── analysis/           # MetricGrid, SmartInsightsPanel, CategoryBreakdownList
│   │   ├── budget/             # BudgetOverviewCard, BudgetCategoryCard, BudgetFormModal
│   │   ├── charts/             # CategoryPieChart, MonthlyBarChart, TrendLineChart, BudgetBarChart, PaymentMethodChart
│   │   ├── expenses/           # ExpenseFilters, ExpenseTable, ExpenseFormModal, ExpenseImportModal
│   │   ├── goals/              # GoalCard, GoalFormModal, GoalContributeModal
│   │   ├── income/             # IncomeFilters, IncomeTable, IncomeFormModal
│   │   ├── layout/             # Layout, Sidebar (native <dialog> mobile drawer)
│   │   ├── recurring/          # RecurringTable, RecurringFormModal
│   │   └── ui/                 # Modal, ConfirmDialog, Toast, ThemeToggle, EmptyState, Skeleton
│   ├── context/                # AuthContext, ThemeContext
│   ├── hooks/                  # useToast
│   ├── pages/                  # Dashboard, Expenses, Income, Budget, Recurring, Goals, Analysis, Reports, Profile, Login, Register
│   ├── services/               # Axios client & modular API services
│   ├── tests/                  # Vitest + Testing Library frontend tests
│   └── utils/                  # constants, formatters, csv, validators
├── package.json
└── vitest.config.ts
```

---

## Running on Localhost

### Option 1: Development Mode (Vite + Express, Zero-Config Local or MongoDB)

1. **Install dependencies** (root and `server/`):
   ```bash
   npm install
   npm --prefix server install
   ```
2. **Optional — Configure MongoDB** (copy `server/.env.example` to `server/.env`):
   - With `STORAGE_MODE=auto` (default), the backend connects to `MONGODB_URI` if available, or automatically uses persistent local JSON storage in `server/data/` when MongoDB is not running.
   ```env
   NODE_ENV=development
   PORT=5000
   HOST=127.0.0.1
   STORAGE_MODE=auto
   MONGODB_URI=mongodb://127.0.0.1:27017/expense_tracker
   CLIENT_URL=http://localhost:5173
   ```
3. **Seed demo data (optional)**:
   ```bash
   npm --prefix server run seed
   ```
   Demo credentials: `demo@expense.com` / `password123`.
4. **Start backend & frontend** (in two terminals):
   ```bash
   # Terminal 1 (API server on http://127.0.0.1:5000)
   npm --prefix server run dev

   # Terminal 2 (Vite dev server on http://localhost:5173)
   npm run dev
   ```
   Open **http://localhost:5173** in your browser.

### Option 2: Single-Process Production Localhost

```bash
npm run build
NODE_ENV=production npm run start:local
```
Open **http://127.0.0.1:5000** in your browser.

---

## Standalone Windows `.exe` Installation

To build or run the standalone Windows desktop installer in `installer/`:

```bash
npm run dist:win
```

Or double-click `installer/build-installer.bat`. This generates:
- `installer/Smart Expense Tracker Setup 2.0.0.exe` — Full Windows NSIS installer
- `installer/win-unpacked/Smart Expense Tracker.exe` — Portable executable folder

See [installer/INSTALLER_GUIDE.md](installer/INSTALLER_GUIDE.md) for end-user installation steps.

---

## Testing & Verification

Run all automated tests, typechecks, and linting:

```bash
# Frontend unit & component tests (Vitest + Testing Library)
npm test

# Backend security, validation & API integration tests (Vitest + Supertest)
npm --prefix server test

# TypeScript & ESLint checks
npm run typecheck
npm run lint
```

---

## API Reference

| Group | Endpoints |
|-------|-----------|
| **Health** | `GET /api/health` |
| **Auth & Profile** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `PUT /api/auth/profile`, `PUT /api/auth/password`, `GET /api/auth/export-json`, `POST /api/auth/load-demo` |
| **Expenses** | `GET /api/expenses`, `POST /api/expenses`, `PUT /api/expenses/:id`, `DELETE /api/expenses/:id`, `POST /api/expenses/bulk-delete`, `POST /api/expenses/import` |
| **Income** | `GET /api/income`, `POST /api/income`, `PUT /api/income/:id`, `DELETE /api/income/:id`, `POST /api/income/bulk-delete` |
| **Budgets** | `GET /api/budgets`, `POST /api/budgets`, `POST /api/budgets/copy-previous`, `PUT /api/budgets/:id`, `DELETE /api/budgets/:id` |
| **Recurring** | `GET /api/recurring`, `POST /api/recurring`, `POST /api/recurring/process`, `PUT /api/recurring/:id`, `DELETE /api/recurring/:id` |
| **Savings Goals** | `GET /api/goals`, `POST /api/goals`, `POST /api/goals/:id/contribute`, `PUT /api/goals/:id`, `DELETE /api/goals/:id` |
| **Analytics** | `GET /api/analytics/summary`, `GET /api/analytics/categories`, `GET /api/analytics/payment-methods`, `GET /api/analytics/monthly`, `GET /api/analytics/trends`, `GET /api/analytics/budget-comparison`, `GET /api/analytics/insights` |

---

## License

MIT License — see [LICENSE](LICENSE).
