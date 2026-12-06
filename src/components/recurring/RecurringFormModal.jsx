import { useId } from 'react';
import Modal from '../ui/Modal';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  RECURRING_FREQUENCIES,
  getCurrencySymbol,
} from '../../utils/constants';

export default function RecurringFormModal({ open, form, setForm, onSubmit, onClose, submitting }) {
  const typeId = useId();
  const amountId = useId();
  const catId = useId();
  const freqId = useId();
  const dateId = useId();
  const pmId = useId();
  const descId = useId();

  const options = form.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_SOURCES;

  return (
    <Modal open={open} title="Add Recurring Rule" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={typeId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Transaction Type
            </label>
            <select
              id={typeId}
              value={form.type}
              onChange={(e) => {
                const nextType = e.target.value;
                setForm({
                  ...form,
                  type: nextType,
                  categoryOrSource: nextType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_SOURCES[0],
                });
              }}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label htmlFor={amountId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Amount ({getCurrencySymbol()}) <span aria-hidden="true">*</span>
            </label>
            <input
              id={amountId}
              type="number"
              min="0.01"
              step="0.01"
              autoFocus
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={catId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {form.type === 'expense' ? 'Category' : 'Source'}
            </label>
            <select
              id={catId}
              value={form.categoryOrSource}
              onChange={(e) => setForm({ ...form, categoryOrSource: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              {options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={freqId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Frequency
            </label>
            <select
              id={freqId}
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              {RECURRING_FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={dateId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Next Run Date <span aria-hidden="true">*</span>
            </label>
            <input
              id={dateId}
              type="date"
              required
              value={form.nextRunDate}
              onChange={(e) => setForm({ ...form, nextRunDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
          {form.type === 'expense' && (
            <div>
              <label htmlFor={pmId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Payment Method
              </label>
              <select
                id={pmId}
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label htmlFor={descId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Description
          </label>
          <input
            id={descId}
            type="text"
            maxLength={500}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="e.g., Monthly Apartment Rent"
          />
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
            {submitting ? 'Saving...' : 'Save Rule'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
