import { Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../../utils/constants';

export default function BudgetCategoryCard({ item, onEdit, onDelete }) {
  const pct = item.percentage;
  const over = item.actual > item.budget;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            {item.category}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit ${item.category} budget`}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete ${item.category} budget`}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <span className={`text-sm font-semibold tabular-nums ${over ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'}`}>
          {Math.round(pct)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={Math.min(Math.round(pct), 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${item.category} budget usage`}
        className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3"
      >
        <div
          className={`h-full rounded-full transition-all ${over ? 'bg-red-500' : pct >= 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <div>
          <span className="text-slate-500 dark:text-slate-400">Budget: </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{formatCurrency(item.budget)}</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Spent: </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{formatCurrency(item.actual)}</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Left: </span>
          <span className={`font-semibold tabular-nums ${item.remaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {formatCurrency(item.remaining)}
          </span>
        </div>
      </div>

      {over && (
        <div className="flex items-center gap-2 mt-3 p-2.5 bg-red-50 dark:bg-red-950/50 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" aria-hidden="true" />
          <span className="text-xs text-red-700 dark:text-red-300 font-medium">
            Exceeded budget by {formatCurrency(Math.abs(item.remaining))}
          </span>
        </div>
      )}
      {!over && pct >= 85 && (
        <div className="flex items-center gap-2 mt-3 p-2.5 bg-amber-50 dark:bg-amber-950/50 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" aria-hidden="true" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            Approaching budget limit ({Math.round(pct)}% used)
          </span>
        </div>
      )}
    </div>
  );
}
