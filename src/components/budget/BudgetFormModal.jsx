import { useId } from 'react';
import Modal from '../ui/Modal';
import { EXPENSE_CATEGORIES, getCurrencySymbol, monthName } from '../../utils/constants';

export default function BudgetFormModal({ open, editId, form, setForm, onSubmit, onClose, submitting }) {
  const categoryId = useId();
  const amountId = useId();
  const monthId = useId();
  const yearId = useId();

  return (
    <Modal open={open} title={editId ? 'Edit Budget' : 'Set Budget'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor={categoryId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Category
          </label>
          <select
            id={categoryId}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            disabled={!!editId}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm disabled:opacity-60"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={amountId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Budget Amount ({getCurrencySymbol()}) <span aria-hidden="true">*</span>
          </label>
          <input
            id={amountId}
            type="number"
            min="1"
            step="1"
            autoFocus
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="5000"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={monthId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Month
            </label>
            <select
              id={monthId}
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
              disabled={!!editId}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm disabled:opacity-60"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i} value={i + 1}>{monthName(i)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={yearId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Year
            </label>
            <input
              id={yearId}
              type="number"
              min="2000"
              max="2100"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              disabled={!!editId}
              required
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm disabled:opacity-60"
            />
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg"
          >
            {submitting ? 'Saving...' : editId ? 'Update Budget' : 'Save Budget'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
