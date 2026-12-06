import { Pause, Play, Trash2, Repeat } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/constants';
import EmptyState from '../ui/EmptyState';

export default function RecurringTable({ items, loading, onToggleActive, onDelete, onAddClick }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div tabIndex={0} role="region" aria-labelledby="recurring-table-caption" className="table-wrapper">
        <table className="w-full">
          <caption id="recurring-table-caption" className="sr-only">Recurring transactions rules</caption>
          <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Type</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Category / Source</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Description</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Frequency</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Next Run</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Amount</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-slate-400 text-sm">Loading recurring rules...</td></tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={Repeat}
                    title="No recurring rules yet"
                    description="Automate monthly salary, apartment rent, or subscriptions."
                    action={
                      onAddClick && (
                        <button
                          type="button"
                          onClick={onAddClick}
                          className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                        >
                          Create Recurring Rule
                        </button>
                      )
                    }
                  />
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full capitalize ${
                        item.type === 'income'
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200">{item.categoryOrSource}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 max-w-xs truncate">{item.description || '—'}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 capitalize">{item.frequency}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDate(item.nextRunDate)}
                    {!item.active && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        Paused
                      </span>
                    )}
                  </td>
                  <td
                    className={`px-4 py-3 text-sm font-semibold text-right whitespace-nowrap tabular-nums ${
                      item.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleActive(item)}
                      aria-label={item.active ? 'Pause rule' : 'Resume rule'}
                      title={item.active ? 'Pause rule' : 'Resume rule'}
                      className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors"
                    >
                      {item.active ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item._id)}
                      aria-label="Delete recurring rule"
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
