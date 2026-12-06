import { formatCurrency } from '../../utils/constants';

export default function BudgetOverviewCard({ comparison }) {
  const totalBudget = comparison.reduce((s, c) => s + c.budget, 0);
  const totalActual = comparison.reduce((s, c) => s + c.actual, 0);
  const totalRemaining = totalBudget - totalActual;
  const overallPct = totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Overall Budget Usage</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{Math.round(overallPct)}%</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">Spent / Budget</p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {formatCurrency(totalActual)} / {formatCurrency(totalBudget)}
          </p>
        </div>
      </div>
      <div
        role="progressbar"
        aria-valuenow={Math.min(Math.round(overallPct), 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Overall monthly budget utilization"
        className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all ${
            overallPct >= 100 ? 'bg-red-500' : overallPct >= 85 ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${Math.min(overallPct, 100)}%` }}
        />
      </div>
      <p className={`text-sm mt-2 font-medium ${totalRemaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
        {totalRemaining < 0
          ? `Over budget by ${formatCurrency(Math.abs(totalRemaining))}`
          : `${formatCurrency(totalRemaining)} remaining`}
      </p>
    </div>
  );
}
