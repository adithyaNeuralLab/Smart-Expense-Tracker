import { useId } from 'react';
import Modal from '../ui/Modal';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, getCurrencySymbol } from '../../utils/constants';

export default function ExpenseFormModal({ open, editId, form, setForm, onSubmit, onClose, submitting }) {
  const amountId = useId();
  const categoryId = useId();
  const paymentId = useId();
  const dateId = useId();
  const descId = useId();

  return (
    <Modal open={open} title={editId ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor={amountId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Amount ({getCurrencySymbol()}) <span aria-hidden="true">*</span>
          </label>
          <input
            id={amountId}
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            autoFocus
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="0.00"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={categoryId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Category
            </label>
            <select
              id={categoryId}
              name="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={paymentId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Payment Method
            </label>
            <select
              id={paymentId}
              name="paymentMethod"
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor={dateId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Date <span aria-hidden="true">*</span>
          </label>
          <input
            id={dateId}
            name="date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
          />
        </div>
        <div>
          <label htmlFor={descId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Description
          </label>
          <textarea
            id={descId}
            name="description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            maxLength={500}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="Optional note..."
          />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            {submitting ? 'Saving...' : editId ? 'Update Expense' : 'Add Expense'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
