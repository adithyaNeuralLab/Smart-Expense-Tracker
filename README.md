# Smart Expense Tracker (v3.0.0) — AI-Powered Personal Finance Management System

A full-stack, offline-first, security-hardened personal finance platform built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, **Tesseract.js OCR**, **jsPDF**, **Node.js**, **Express**, **MongoDB / Standalone Local Store**, and **Electron** (Windows `.exe` desktop installer).

---

## Core & v3.0.0 Capabilities

### AI & Automation
- **AI Financial Assistant & Chatbot** (`/assistant`) — Monthly **Financial Health Score (0–100)**, daily-pace **Budget Overrun Forecasting** with suggested adjustments, statistical **Unusual Transaction Detection**, personalized saving tips, and natural-language Q&A over your actual records (*"How much did I spend on Food last month?"*, *"Can I afford a purchase of 10000?"*, *"What is my net worth?"*).
- **Smart Receipt Scanning (OCR)** — Client-side Tesseract OCR image scanning + structured receipt parser extracting **Merchant, Amount, Tax/GST, Date, and Category** for user confirmation.
- **Bank Statement Integration** — Import `.csv`, `.tsv`, Excel XML (`.xls`/`.xml`), `.pdf` text statements, or `.txt` files with automatic extraction, **duplicate detection**, and ML auto-categorization before import.
- **ML Expense Auto-Categorization** — Hybrid Multinomial Naive Bayes + merchant keyword classifier trained dynamically on your transaction history.

### Wealth, Planning & Collaboration
- **Subscription Management** (`/subscriptions`) — Detects recurring subscriptions, computes monthly & **annualized cost**, alerts on upcoming 14-day renewals, and flags inactive/unused subscriptions.
- **Financial Calendar** (`/calendar`) — Interactive monthly schedule displaying bills, salary credits, debt EMIs, and savings goal target dates.
- **Accounts & Wealth Hub** (`/wealth`) — Multi-account/wallet balances (`Cash`, `Bank`, `Savings`, `Credit Card`, `Digital Wallet`) with inter-account transfers, **Net Worth Tracker** (assets vs liabilities), **Investment Portfolio** (ROI & allocation), **Debt & EMI Payoff Projections**, and **6-Month Emergency Fund Planner**.
- **Shared & Family Finance** (`/shared`) — Role-based roommate/family groups, shared budgets, bill splitting, net balances, and settlement tracking.
- **Gamification & Challenges** (`/challenges`) — Reward points, no-spend day streaks, achievement badges, and progress check-ins.
- **Personalized Dashboard** (`/dashboard`) — Customizable widget visibility persisted per user, month/year selector, and quick-add modals.
- **Advanced Analytics & Reports** (`/analysis`, `/reports`) — Spending heatmap, top merchants, recurring vs non-recurring split, weekday vs weekend analysis, tax summary, and downloadable **CSV**, **Excel (`.xls`)**, **PDF**, and Print reports.

### Offline-First, Sync & Security
- **Offline-First Queue & Restore Points** — Queues offline creations locally and auto-syncs via `/api/collab/sync/push` when connectivity returns, with manual & auto-sync restore points.
- **Account Security & Privacy** — RFC 6238 **Two-Factor Authentication (TOTP 2FA)**, login history & active session revocation, 5-attempt account lockout protection, full JSON backup export, and permanent account deletion.
- **Hardened Backend** — `helmet` CSP/headers, CORS allowlist, `express-rate-limit`, NoSQL/prototype-pollution sanitization, ReDoS-safe regex escaping, 24-hex ID checks, and CSV formula injection neutralization (`CWE-1236`).

---

## Modular Project Structure

```text
smartexpensetracker-main/
├── electron/
│   ├── main.cjs                     # Embedded Express server + Electron BrowserWindow
│   └── preload.cjs                  # Context-isolated preload bridge
├── installer/
│   ├── INSTALLER_GUIDE.md           # Desktop installation & rebuild guide
│   ├── build-installer.bat          # One-click Windows .exe build script
│   └── Smart Expense Tracker Setup 3.0.0.exe  # Tracked via Git LFS
├── public/
│   └── theme-init.js                # Zero-FOUC Light/Dark/System initializer
├── server/
│   ├── config/                      # env.js, db.js (MongoDB + LocalStore fallback)
│   ├── controllers/                 # auth, expense, income, budget, recurring, goal, ai, wealth, collab, analytics
│   ├── middleware/                  # auth.js, security.js, validate.js, errorHandler.js
│   ├── models/                      # Mongoose schemas (15 collections)
│   ├── routes/                      # Modular Express routers
│   ├── services/                    # categorizer, aiAnalytics, chatbot, receiptParser, statementImport, subscription, debt, netWorth, calendar, twoFactor, gamification, sync, seed
│   ├── storage/                     # localStore.js (atomic JSON), repository.js
│   ├── tests/                       # securityAndValidation, api.integration, aiAndWealth
│   ├── app.js                       # Express app factory
│   └── server.js                    # Server entrypoint (auto-seeds demo user on fresh DB)
├── src/
│   ├── components/
│   │   ├── analysis/                # MetricGrid, SmartInsightsPanel, CategoryBreakdownList
│   │   ├── assistant/               # HealthScoreCard, BudgetForecastList, AnomalyAlertsCard, FinancialChatbot
│   │   ├── budget/                  # BudgetOverviewCard, BudgetCategoryCard, BudgetFormModal
│   │   ├── charts/                  # CategoryPieChart, MonthlyBarChart, TrendLineChart, BudgetBarChart, PaymentMethodChart
│   │   ├── expenses/                # ExpenseFilters, ExpenseTable, ExpenseFormModal, ExpenseImportModal, ReceiptScannerModal, StatementImportModal
│   │   ├── goals/                   # GoalCard, GoalFormModal, GoalContributeModal
│   │   ├── income/                  # IncomeFilters, IncomeTable, IncomeFormModal
│   │   ├── layout/                  # Layout, Sidebar (with online/offline sync indicator)
│   │   ├── recurring/               # RecurringTable, RecurringFormModal
│   │   ├── reports/                 # ReportFilterBar, ReportSummaryCard, ReportTransactionsTable
│   │   ├── ui/                      # Modal (<dialog>), ConfirmDialog, Toast, ThemeToggle, EmptyState, Skeleton
│   │   └── wealth/                  # AccountsTab, NetWorthTab, InvestmentsTab, DebtsTab
│   ├── context/                     # AuthContext, ThemeContext
│   ├── pages/                       # 17 lazy-loaded route pages
│   ├── services/                    # api.js, aiService.js, wealthService.js, services.js
│   ├── tests/                       # Vitest + Testing Library tests
│   └── utils/                       # constants, formatters, csv, exportFormats (Excel/PDF), receiptOcr, offlineQueue, validators
└── package.json
```

---

## Running on Localhost

1. **Install dependencies:**
   ```bash
   npm install
   npm --prefix server install
   ```
2. **Start development servers** (zero-config local storage, or configure `MONGODB_URI` in `server/.env`):
   ```bash
   # Terminal 1 (API server at http://127.0.0.1:5000)
   npm --prefix server run dev

   # Terminal 2 (Frontend at http://localhost:5173)
   npm run dev
   ```
   - Demo login (auto-seeded on first start): **`demo@expense.com`** / **`password123`**
3. **Production single-process localhost:**
   ```bash
   npm run build
   NODE_ENV=production npm run start:local
   ```

---

## Standalone Windows `.exe` Installer

Install directly using **`installer/Smart Expense Tracker Setup 3.0.0.exe`** (tracked in Git LFS) or rebuild anytime via:

```bash
npm run dist:win
```

See [installer/INSTALLER_GUIDE.md](installer/INSTALLER_GUIDE.md) for details.

---

## Testing & Verification

```bash
npm run typecheck
npm run lint
npm test                 # Frontend unit & component tests
npm --prefix server test # Backend security, API, AI, OCR, Sync & 2FA tests
```

---

## License

MIT License — see [LICENSE](LICENSE).
