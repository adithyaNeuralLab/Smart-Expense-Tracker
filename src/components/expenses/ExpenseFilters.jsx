import { Search, RotateCcw } from 'lucide-react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../utils/constants';

export default function ExpenseFilters({
  search,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  paymentFilter,
  onPaymentChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  onReset,
}) {
  const hasFilters = search || categoryFilter !== 'All' || paymentFilter !== 'All' || startDate || endDate;

  return (
    <search aria-label="Filter expenses" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <label htmlFor="expense-search" className="sr-only">Search expenses</label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="expense-search"
            type="search"
            placeholder="Search description, category, method..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          />
        </div>
        <div>
          <label htmlFor="expense-category-filter" className="sr-only">Filter by category</label>
          <select
            id="expense-category-filter"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="expense-payment-filter" className="sr-only">Filter by payment method</label>
          <select
            id="expense-payment-filter"
            value={paymentFilter}
            onChange={(e) => onPaymentChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          >
            <option value="All">All Methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="expense-start-date" className="sr-only">Start date</label>
          <input
            id="expense-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            aria-label="Start date"
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          />
        </div>
        <div className="flex gap-2">
          <label htmlFor="expense-end-date" className="sr-only">End date</label>
          <input
            id="expense-end-date"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            aria-label="End date"
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          />
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset filters"
              aria-label="Reset filters"
              className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </search>
  );
}
