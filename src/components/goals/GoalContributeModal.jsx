import { useId } from 'react';
import Modal from '../ui/Modal';
import { formatCurrency, getCurrencySymbol } from '../../utils/constants';

export default function GoalContributeModal({ goal, amount, setAmount, onSubmit, onClose, submitting }) {
  const amountId = useId();

  return (
    <Modal open={!!goal} title={goal ? `Add Funds to ${goal.name}` : 'Add Funds'} onClose={onClose} maxWidth="max-w-sm">
      {goal && (
        <form onSubmit={onSubmit} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current: <strong className="text-slate-700 dark:text-slate-200">{formatCurrency(goal.currentAmount)}</strong> /{' '}
            {formatCurrency(goal.targetAmount)}
          </p>
          <div>
            <label htmlFor={amountId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Contribution Amount ({getCurrencySymbol()}) <span aria-hidden="true">*</span>
            </label>
            <input
              id={amountId}
              type="number"
              min="1"
              step="1"
              autoFocus
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              placeholder="1000"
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
              {submitting ? 'Adding...' : 'Add Funds'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
