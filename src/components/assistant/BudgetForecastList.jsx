import { TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../../utils/constants';

export default function BudgetForecastList({ forecasts = [], projectedMonthSpend = 0 }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">AI Budget & Expense Forecast</h2>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Projected Month Spend: <strong className="text-slate-800 dark:text-slate-100">{formatCurrency(projectedMonthSpend)}</strong>
        </span>
      </div>

      {forecasts.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">Set monthly budgets to unlock per-category overrun forecasting.</p>
      ) : (
        <div className="space-y-3">
          {forecasts.map((f) => (
            <div key={f.category} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-start gap-2.5">
                {f.willExceed ? (
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{f.category}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Spent {formatCurrency(f.spent)} of {formatCurrency(f.budget)} · Projected {formatCurrency(f.projected)}
                  </p>
                </div>
              </div>
              <div className="text-xs font-medium">
                {f.willExceed ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
                    Suggested Limit: {formatCurrency(f.recommendedBudget)}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                    On Track
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
