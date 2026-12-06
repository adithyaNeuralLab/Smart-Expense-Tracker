import { ArrowUpDown, Pencil, Trash2, Receipt } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/constants';
import EmptyState from '../ui/EmptyState';

export default function ExpenseTable({
  expenses,
  loading,
  sortBy,
  sortOrder,
  onSort,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
  onAddClick,
}) {
  const allSelected = expenses.length > 0 && expenses.every((e) => selectedIds.includes(e._id));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="expenses-table-caption"
        className="table-wrapper"
      >
        <table className="w-full">
          <caption id="expenses-table-caption" className="sr-only">
            Expense transactions list
          </caption>
          <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" className="px-4 py-3 text-left w-10">
                <input
                  type="checkbox"
                  aria-label="Select all visible expenses"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="rounded border-slate-300 text-emerald-600 accent-emerald-600"
                />
              </th>
              <SortableTh
                label="Date"
                field="date"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTh
                label="Category"
                field="category"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                Description
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                Payment
              </th>
              <SortableTh
                label="Amount"
                field="amount"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
                align="right"
              />
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-400 text-sm">
                  Loading expenses...
                </td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={Receipt}
                    title="No expenses found"
                    description="Try clearing your filters or record a new expense."
                    action={
                      onAddClick && (
                        <button
                          type="button"
                          onClick={onAddClick}
                          className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                        >
                          Add Expense
                        </button>
                      )
                    }
                  />
                </td>
              </tr>
            ) : (
              expenses.map((e) => (
                <tr key={e._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select expense ${e.description || e.category}`}
                      checked={selectedIds.includes(e._id)}
                      onChange={() => onToggleSelect(e._id)}
                      className="rounded border-slate-300 text-emerald-600 accent-emerald-600"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDate(e.date)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 max-w-xs truncate">
                    {e.description || '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {e.paymentMethod}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-red-600 dark:text-red-400 text-right whitespace-nowrap tabular-nums">
                    {formatCurrency(e.amount)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEdit(e)}
                      aria-label={`Edit expense ${e.description || e.category}`}
                      className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(e._id)}
                      aria-label={`Delete expense ${e.description || e.category}`}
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

function SortableTh({ label, field, sortBy, sortOrder, onSort, align = 'left' }) {
  const active = sortBy === field;
  const ariaSort = active ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={`px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ${
          align === 'right' ? 'flex-row-reverse' : ''
        }`}
      >
        <span>{label}</span>
        <ArrowUpDown
          className={`w-3.5 h-3.5 ${active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}
          aria-hidden="true"
        />
      </button>
    </th>
  );
}
