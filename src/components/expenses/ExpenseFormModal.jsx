import { useId, useState } from 'react';
import { Sparkles } from 'lucide-react';
import Modal from '../ui/Modal';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, getCurrencySymbol } from '../../utils/constants';
import { aiService } from '../../services/services';

export default function ExpenseFormModal({ open, editId, form, setForm, onSubmit, onClose, submitting }) {
  const amountId = useId();
  const categoryId = useId();
  const paymentId = useId();
  const dateId = useId();
  const merchantId = useId();
  const taxId = useId();
  const descId = useId();
  const subId = useId();

  const [predicting, setPredicting] = useState(false);

  async function handleAutoCategorize() {
    if (!form.description && !form.merchant) return;
    setPredicting(true);
    try {
      const res = await aiService.categorize(form.description, form.merchant);
      if (res?.category) {
        setForm((prev) => ({ ...prev, category: res.category }));
      }
    } finally {
      setPredicting(false);
    }
  }

  return (
    <Modal open={open} title={editId ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          <div>
            <label htmlFor={merchantId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Merchant / Store
            </label>
            <input
              id={merchantId}
              name="merchant"
              type="text"
              maxLength={120}
              value={form.merchant || ''}
              onChange={(e) => setForm({ ...form, merchant: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              placeholder="Swiggy, Amazon, Metro..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor={categoryId} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Category
              </label>
              <button
                type="button"
                onClick={handleAutoCategorize}
                disabled={predicting || (!form.description && !form.merchant)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline disabled:opacity-40"
              >
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                {predicting ? 'Predicting...' : 'AI Auto-Tag'}
              </button>
            </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            <label htmlFor={taxId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Tax / GST ({getCurrencySymbol()})
            </label>
            <input
              id={taxId}
              name="taxAmount"
              type="number"
              min="0"
              step="0.01"
              value={form.taxAmount || ''}
              onChange={(e) => setForm({ ...form, taxAmount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              placeholder="0"
            />
          </div>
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

        <label htmlFor={subId} className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            id={subId}
            type="checkbox"
            checked={Boolean(form.isSubscription)}
            onChange={(e) => setForm({ ...form, isSubscription: e.target.checked })}
            className="accent-emerald-600"
          />
          Mark as recurring subscription
        </label>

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
