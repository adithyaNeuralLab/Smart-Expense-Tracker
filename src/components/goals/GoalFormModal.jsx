import { useId } from 'react';
import Modal from '../ui/Modal';
import { getCurrencySymbol } from '../../utils/constants';

export default function GoalFormModal({ open, editId, form, setForm, onSubmit, onClose, submitting }) {
  const nameId = useId();
  const targetId = useId();
  const currentId = useId();
  const dateId = useId();
  const catId = useId();
  const notesId = useId();

  return (
    <Modal open={open} title={editId ? 'Edit Savings Goal' : 'Create Savings Goal'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor={nameId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Goal Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={nameId}
            type="text"
            required
            autoFocus
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="e.g., Emergency Fund"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={targetId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Target Amount ({getCurrencySymbol()}) <span aria-hidden="true">*</span>
            </label>
            <input
              id={targetId}
              type="number"
              min="1"
              step="1"
              required
              value={form.targetAmount}
              onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor={currentId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Initial Saved ({getCurrencySymbol()})
            </label>
            <input
              id={currentId}
              type="number"
              min="0"
              step="1"
              value={form.currentAmount}
              onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={catId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Category
            </label>
            <input
              id={catId}
              type="text"
              maxLength={50}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              placeholder="Safety Net, Travel, Tech..."
            />
          </div>
          <div>
            <label htmlFor={dateId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Target Date
            </label>
            <input
              id={dateId}
              type="date"
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor={notesId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Notes
          </label>
          <textarea
            id={notesId}
            rows={2}
            maxLength={300}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            placeholder="Optional milestone notes..."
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
            {submitting ? 'Saving...' : editId ? 'Update Goal' : 'Create Goal'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
