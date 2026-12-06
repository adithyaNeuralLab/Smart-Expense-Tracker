import { Pencil, Trash2, TrendingUp } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/constants';
import EmptyState from '../ui/EmptyState';

export default function IncomeTable({
  incomes,
  loading,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
  onAddClick,
}) {
  const allSelected = incomes.length > 0 && incomes.every((i) => selectedIds.includes(i._id));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div tabIndex={0} role="region" aria-labelledby="income-table-caption" className="table-wrapper">
        <table className="w-full">
          <caption id="income-table-caption" className="sr-only">Income records list</caption>
          <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" className="px-4 py-3 text-left w-10">
                <input
                  type="checkbox"
                  aria-label="Select all visible income records"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="rounded border-slate-300 text-emerald-600 accent-emerald-600"
                />
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Date</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Source</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Description</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Amount</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-slate-400 text-sm">Loading income records...</td></tr>
            ) : incomes.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    icon={TrendingUp}
                    title="No income records found"
                    description="Record your salary, freelance earnings, or other income sources."
                    action={
                      onAddClick && (
                        <button
                          type="button"
                          onClick={onAddClick}
                          className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                        >
                          Add Income
                        </button>
                      )
                    }
                  />
                </td>
              </tr>
            ) : (
              incomes.map((i) => (
                <tr key={i._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select income ${i.description || i.source}`}
                      checked={selectedIds.includes(i._id)}
                      onChange={() => onToggleSelect(i._id)}
                      className="rounded border-slate-300 text-emerald-600 accent-emerald-600"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">{formatDate(i.date)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                      {i.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 max-w-xs truncate">{i.description || '—'}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400 text-right whitespace-nowrap tabular-nums">
                    {formatCurrency(i.amount)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEdit(i)}
                      aria-label={`Edit income ${i.description || i.source}`}
                      className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(i._id)}
                      aria-label={`Delete income ${i.description || i.source}`}
                      className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors ml-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
