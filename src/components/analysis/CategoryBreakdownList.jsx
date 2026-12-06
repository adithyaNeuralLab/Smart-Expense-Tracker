import { CATEGORY_COLORS, formatCurrency } from '../../utils/constants';

export default function CategoryBreakdownList({ categories, totalSpend }) {
  if (categories.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-400 dark:text-slate-500 text-sm">
        No expense data for this period.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {categories.map((c) => {
        const pct = totalSpend > 0 ? (c.total / totalSpend) * 100 : 0;
        const color = CATEGORY_COLORS[c.category] || '#10b981';
        return (
          <div key={c.category}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {c.category} <span className="text-xs text-slate-400">({c.count} txns)</span>
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {formatCurrency(c.total)} · {Math.round(pct)}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
