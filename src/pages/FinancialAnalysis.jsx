import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { aiService, analyticsService } from '../services/services';
import { formatCurrency, monthName, currentMonth, currentYear } from '../utils/constants';
import MetricGrid from '../components/analysis/MetricGrid';
import SmartInsightsPanel from '../components/analysis/SmartInsightsPanel';
import CategoryBreakdownList from '../components/analysis/CategoryBreakdownList';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import TrendLineChart from '../components/charts/TrendLineChart';
import PaymentMethodChart from '../components/charts/PaymentMethodChart';

export default function FinancialAnalysis() {
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [categories, setCategories] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [trends, setTrends] = useState([]);
  const [insights, setInsights] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const start = new Date(year, month - 1, 1).toISOString();
        const end = new Date(year, month, 0, 23, 59, 59, 999).toISOString();
        const [c, pm, m, t, i, ai] = await Promise.all([
          analyticsService.categories({ startDate: start, endDate: end }),
          analyticsService.paymentMethods({ startDate: start, endDate: end }),
          analyticsService.monthly(),
          analyticsService.trends({ month, year }),
          analyticsService.insights({ month, year }),
          aiService.analysis({ month, year }),
        ]);
        setCategories(c);
        setPaymentMethods(pm);
        setMonthly(m);
        setTrends(t);
        setInsights(i);
        setAiData(ai);
      } catch {
        setError('Failed to load analysis data. Is the server running?');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [month, year]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-32 bg-slate-200/70 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mb-3" aria-hidden="true" />
        <p className="text-slate-700 dark:text-slate-200 font-medium">{error}</p>
      </div>
    );
  }

  const highestCategory = categories[0] || null;
  const totalCategorySpend = categories.reduce((s, c) => s + c.total, 0);
  const avgDaily = insights?.avgDaily || 0;
  const maxHeat = Math.max(1, ...((aiData?.heatmap || []).map((h) => h.amount)));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Financial Analysis</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Deep analytics, spending heatmap, and merchant insights for {monthName(month - 1)} {year}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select aria-label="Analysis month" value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm">
            {Array.from({ length: 12 }).map((_, i) => <option key={i} value={i + 1}>{monthName(i)}</option>)}
          </select>
          <input aria-label="Analysis year" type="number" min="2000" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value) || currentYear())} className="w-24 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm" />
        </div>
      </div>

      <MetricGrid highestCategory={highestCategory} avgDaily={avgDaily} insights={insights} selectedMonth={month} />

      <SmartInsightsPanel insights={insights} />

      {/* Daily Spending Heatmap & Top Merchants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">Daily Spending Heatmap</h2>
          <div className="grid grid-cols-7 gap-2">
            {(aiData?.heatmap || []).map((cell) => {
              const ratio = cell.amount / maxHeat;
              const bg =
                cell.amount === 0
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  : ratio > 0.7
                    ? 'bg-red-500 text-white'
                    : ratio > 0.35
                      ? 'bg-amber-400 text-slate-900'
                      : 'bg-emerald-400 text-slate-900';
              return (
                <div key={cell.day} title={`Day ${cell.day}: ${formatCurrency(cell.amount)}`} className={`rounded-lg p-2 text-center text-xs font-semibold ${bg}`}>
                  {cell.day}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Recurring: <strong>{formatCurrency(aiData?.recurringVsNonRecurring?.recurring || 0)}</strong></span>
            <span>One-time: <strong>{formatCurrency(aiData?.recurringVsNonRecurring?.nonRecurring || 0)}</strong></span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">Top Merchants & Vendors</h2>
          {aiData?.topMerchants?.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {aiData.topMerchants.map((m) => (
                <li key={m.merchant} className="py-2 flex items-center justify-between">
                  <span className="text-slate-700 dark:text-slate-200">{m.merchant} <span className="text-xs text-slate-400">({m.count}x)</span></span>
                  <span className="font-semibold tabular-nums">{formatCurrency(m.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No merchant data recorded for this month.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Category-wise Spending</h2>
          <CategoryBreakdownList categories={categories} totalSpend={totalCategorySpend} />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Category Distribution</h2>
          {categories.length > 0 ? <CategoryPieChart data={categories} /> : <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No data to display.</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Payment Method Breakdown</h2>
          {paymentMethods.length > 0 ? <PaymentMethodChart data={paymentMethods} /> : <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No payment data available.</div>}
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Weekday vs Weekend Spending</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">Weekday Total</p>
                <p className="text-lg font-bold tabular-nums mt-1">{formatCurrency(insights?.weekdaySpend || 0)}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">Weekend Total</p>
                <p className="text-lg font-bold text-emerald-600 tabular-nums mt-1">{formatCurrency(insights?.weekendSpend || 0)}</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Comparing Mon–Fri routine spending vs Sat–Sun discretionary spending.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Monthly Income vs Expenses</h2>
        {monthly.length > 0 ? <MonthlyBarChart data={monthly} /> : <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No monthly data available.</div>}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Daily Spending Trend — {monthName(month - 1)} {year}</h2>
        {trends.length > 0 ? <TrendLineChart data={trends} /> : <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No daily data for this month.</div>}
      </div>
    </div>
  );
}
