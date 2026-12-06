import { Search } from 'lucide-react';
import { INCOME_SOURCES } from '../../utils/constants';

export default function IncomeFilters({ search, onSearchChange, sourceFilter, onSourceChange }) {
  return (
    <search aria-label="Filter income" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <label htmlFor="income-search" className="sr-only">Search income</label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="income-search"
            type="search"
            placeholder="Search description or source..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
          />
        </div>
        <div>
          <label htmlFor="income-source-filter" className="sr-only">Filter by source</label>
          <select
            id="income-source-filter"
            value={sourceFilter}
            onChange={(e) => onSourceChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
          >
            <option value="All">All Sources</option>
            {INCOME_SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
    </search>
  );
}
