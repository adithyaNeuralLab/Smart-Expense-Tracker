import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, AlertTriangle, Plus, ArrowRight, Target, SlidersHorizontal } from 'lucide-react';
import { aiService, analyticsService, authService, expenseService, goalService, incomeService } from '../services/services';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, monthName, currentMonth, currentYear } from '../utils/constants';
import SummaryCards from '../components/SummaryCards';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import TrendLineChart from '../components/charts/TrendLineChart';
import PaymentMethodChart from '../components/charts/PaymentMethodChart';
import HealthScoreCard from '../components/assistant/HealthScoreCard';
import ExpenseFormModal from '../components/expenses/ExpenseFormModal';
import IncomeFormModal from '../components/income/IncomeFormModal';
import Modal from '../components/ui/Modal';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const WIDGET_LABELS = [
  { id: 'summary', label: 'Summary KPI Cards' },
  { id: 'healthScore', label: 'AI Financial Health Score' },
  { id: 'categoryPie', label: 'Category Breakdown Chart' },
  { id: 'monthlyBar', label: 'Monthly Income vs Expenses' },
  { id: 'dailyTrend', label: 'Daily Spending Trend' },
  { id: 'paymentMethods', label: 'Payment Method Chart' },
  { id: 'recentExpenses', label: 'Recent Expenses List' },
  { id: 'goals', label: 'Savings Goals Snapshot' },
];

const initialExpenseForm = () => ({
  amount: '',
  category: 'Food',
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: 'UPI',
  merchant: '',
  taxAmount: '',
  isSubscription: false,
  description: '',
});

const initialIncomeForm = () => ({
  amount: '',
  source: 'Salary',
  date: new Date().toISOString().slice(0, 10),
  description: '',
});

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [trends, setTrends] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [goals, setGoals] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [expenseModal, setExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState(initialExpenseForm);
  const [incomeModal, setIncomeModal] = useState(false);
  const [incomeForm, setIncomeForm] = useState(initialIncomeForm);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [widgets, setWidgets] = useState(
    () => user?.dashboardWidgets || WIDGET_LABELS.map((w) => w.id)
  );
  const [submitting, setSubmitting] = useState(false);

  const { toast, show, dismiss } = useToast();

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const start = new Date(year, month - 1, 1).toISOString();
      const end = new Date(year, month, 0, 23, 59, 59, 999).toISOString();
      const [s, c, pm, m, t, recent, g, ai] = await Promise.all([
        analyticsService.summary({ month, year }),
        analyticsService.categories({ startDate: start, endDate: end }),
        analyticsService.paymentMethods({ startDate: start, endDate: end }),
        analyticsService.monthly(),
        analyticsService.trends({ month, year }),
        expenseService.list({ limit: 5, sortBy: 'date', sortOrder: 'desc' }),
        goalService.list(),
        aiService.analysis({ month, year }),
      ]);
      setSummary(s);
      setCategories(c);
      setPaymentMethods(pm);
      setMonthly(m);
      setTrends(t);
      setRecentExpenses(recent);
      setGoals(g.slice(0, 3));
      setAiAnalysis(ai);
    } catch {
      setError('Failed to load dashboard data. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  async function saveWidgetLayout(nextWidgets) {
    setWidgets(nextWidgets);
    try {
      const res = await authService.updateProfile({ dashboardWidgets: nextWidgets });
      if (res?.user) updateUser(res.user);
      show('Dashboard layout saved');
      setCustomizeOpen(false);
    } catch {
      show('Layout updated locally');
      setCustomizeOpen(false);
    }
  }

  async function handleQuickExpense(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await expenseService.create({ ...expenseForm, amount: Number(expenseForm.amount), taxAmount: Number(expenseForm.taxAmount || 0) });
      setExpenseModal(false);
      setExpenseForm(initialExpenseForm());
      show('Expense added');
      loadDashboard();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to add expense', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickIncome(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await incomeService.create({ ...incomeForm, amount: Number(incomeForm.amount) });
      setIncomeModal(false);
      setIncomeForm(initialIncomeForm());
      show('Income added');
      loadDashboard();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to add income', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <DashboardSkeleton />;
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" aria-hidden="true" />
        <p className="text-slate-700 dark:text-slate-200 font-medium">{error}</p>
        <button type="button" onClick={loadDashboard} className="mt-4 px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          Retry
        </button>
      </div>
    );
  }

  const has = (id) => widgets.includes(id);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {monthName(month - 1)} {year} financial overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Month" value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm">
            {Array.from({ length: 12 }).map((_, i) => <option key={i} value={i + 1}>{monthName(i)}</option>)}
          </select>
          <input aria-label="Year" type="number" min="2000" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value) || currentYear())} className="w-24 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm" />
          <button type="button" onClick={() => setCustomizeOpen(true)} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-2 rounded-lg">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Customize
          </button>
          <button type="button" onClick={() => setExpenseModal(true)} className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Expense
          </button>
          <button type="button" onClick={() => setIncomeModal(true)} className="inline-flex items-center gap-1.5 border border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-sm font-medium px-3.5 py-2 rounded-lg">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Income
          </button>
        </div>
      </div>

      {has('summary') && <SummaryCards summary={summary} />}

      {has('healthScore') && aiAnalysis && <HealthScoreCard analysis={aiAnalysis} />}

      {summary.monthlyBudget > 0 && summary.budgetUtilization >= 85 && (
        <div role="alert" className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" aria-hidden="true" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            You have used {Math.round(summary.budgetUtilization)}% of your monthly budget.
            {summary.budgetUtilization >= 100 ? ' You have exceeded your budget!' : ' Consider slowing down your spending.'}
          </p>
        </div>
      )}

      {(has('categoryPie') || has('monthlyBar')) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {has('categoryPie') && (
            <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Category Breakdown</h2>
              {categories.length > 0 ? <CategoryPieChart data={categories} /> : <EmptyChart text="No expenses for this month yet." />}
            </div>
          )}
          {has('monthlyBar') && (
            <div className={`${has('categoryPie') ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5`}>
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Monthly Income vs Expenses</h2>
              {monthly.length > 0 ? <MonthlyBarChart data={monthly} /> : <EmptyChart text="No monthly data available yet." />}
            </div>
          )}
        </div>
      )}

      {(has('dailyTrend') || has('paymentMethods')) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {has('dailyTrend') && (
            <div className={`${has('paymentMethods') ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5`}>
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Daily Spending — {monthName(month - 1)} {year}</h2>
              {trends.length > 0 ? <TrendLineChart data={trends} /> : <EmptyChart text="No daily spending data yet." />}
            </div>
          )}
          {has('paymentMethods') && (
            <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Payment Methods</h2>
              {paymentMethods.length > 0 ? <PaymentMethodChart data={paymentMethods} /> : <EmptyChart text="No payment method data yet." />}
            </div>
          )}
        </div>
      )}

      {(has('recentExpenses') || has('goals')) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {has('recentExpenses') && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">Recent Expenses</h2>
                <Link to="/expenses" className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline">
                  View all <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              {recentExpenses.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">No recent expenses recorded.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentExpenses.map((e) => (
                    <li key={e._id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{e.merchant || e.description || e.category}</p>
                        <p className="text-xs text-slate-500">{e.category} · {e.paymentMethod} · {formatDate(e.date)}</p>
                      </div>
                      <span className="text-sm font-semibold text-red-600 dark:text-red-400 tabular-nums whitespace-nowrap">{formatCurrency(e.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {has('goals') && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">Savings Goals</h2>
                <Link to="/goals" className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline">
                  Manage goals <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              {goals.length === 0 ? (
                <div className="py-6 text-center"><Target className="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" /><p className="text-sm text-slate-400">No savings goals yet.</p></div>
              ) : (
                <div className="space-y-3.5">
                  {goals.map((g) => {
                    const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
                    return (
                      <div key={g._id}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="font-medium text-slate-700 dark:text-slate-200">{g.name}</span>
                          <span className="text-xs text-slate-500 tabular-nums">{formatCurrency(g.currentAmount)} / {formatCurrency(g.targetAmount)}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <QuickStat icon={Calendar} label="Today's Expenses" value={formatCurrency(summary.todayExpenses)} color="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400" />
        <QuickStat icon={Calendar} label="This Week's Expenses" value={formatCurrency(summary.weekExpenses)} color="bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400" />
        <QuickStat icon={Calendar} label="Month Expenses" value={formatCurrency(summary.monthExpenses)} color="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400" />
      </div>

      <Modal open={customizeOpen} title="Customize Dashboard Widgets" onClose={() => setCustomizeOpen(false)}>
        <div className="space-y-3">
          {WIDGET_LABELS.map((w) => {
            const checked = widgets.includes(w.id);
            return (
              <label key={w.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{w.label}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setWidgets((prev) => (prev.includes(w.id) ? prev.filter((x) => x !== w.id) : [...prev, w.id]))
                  }
                  className="accent-emerald-600 w-4 h-4"
                />
              </label>
            );
          })}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCustomizeOpen(false)} className="px-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-lg">
              Cancel
            </button>
            <button type="button" onClick={() => saveWidgetLayout(widgets)} className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg">
              Save Layout
            </button>
          </div>
        </div>
      </Modal>

      <ExpenseFormModal open={expenseModal} editId={null} form={expenseForm} setForm={setExpenseForm} onSubmit={handleQuickExpense} onClose={() => setExpenseModal(false)} submitting={submitting} />
      <IncomeFormModal open={incomeModal} editId={null} form={incomeForm} setForm={setIncomeForm} onSubmit={handleQuickIncome} onClose={() => setIncomeModal(false)} submitting={submitting} />
    </div>
  );
}

function QuickStat({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function EmptyChart({ text }) {
  return <div className="h-64 flex items-center justify-center text-slate-400 text-sm">{text}</div>;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
      <div className="h-8 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 bg-slate-200/70 dark:bg-slate-800 rounded-2xl" />)}
      </div>
    </div>
  );
}
