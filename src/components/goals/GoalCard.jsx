import { CheckCircle2, PlusCircle, Pencil, Trash2, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/constants';

export default function GoalCard({ goal, onContribute, onEdit, onDelete }) {
  const pct = goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">{goal.name}</h3>
              {goal.completed && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{goal.category}</p>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit goal ${goal.name}`}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete goal ${goal.name}`}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between mb-2">
          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(goal.currentAmount)}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            of {formatCurrency(goal.targetAmount)} ({Math.round(pct)}%)
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${goal.name} savings progress`}
          className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3"
        >
          <div
            className={`h-full rounded-full transition-all ${goal.completed ? 'bg-emerald-500' : 'bg-blue-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {goal.notes && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{goal.notes}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-2">
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{goal.targetDate ? `Target: ${formatDate(goal.targetDate)}` : `${formatCurrency(remaining)} left`}</span>
        </div>
        {!goal.completed && (
          <button
            type="button"
            onClick={onContribute}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Add Funds
          </button>
        )}
      </div>
    </div>
  );
}
