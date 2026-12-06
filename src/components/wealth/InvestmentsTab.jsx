import { useState } from 'react';
import { TrendingUp, Trash2, Plus } from 'lucide-react';
import { INVESTMENT_TYPES, formatCurrency } from '../../utils/constants';

export default function InvestmentsTab({ investments, portfolio, onCreate, onDelete }) {
  const [form, setForm] = useState({ name: '', assetType: 'Mutual Funds', investedAmount: '', currentValue: '', units: '1', notes: '' });

  async function handleAdd(e) {
    e.preventDefault();
    await onCreate({
      ...form,
      investedAmount: Number(form.investedAmount),
      currentValue: Number(form.currentValue),
      units: Number(form.units || 1),
    });
    setForm({ name: '', assetType: 'Mutual Funds', investedAmount: '', currentValue: '', units: '1', notes: '' });
  }

  return (
    <div className="space-y-6">
      {portfolio && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Invested Capital</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 tabular-nums mt-1">{formatCurrency(portfolio.invested)}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Current Portfolio Value</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">{formatCurrency(portfolio.currentValue)}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Total Return (ROI)</p>
            <p className={`text-2xl font-bold tabular-nums mt-1 ${portfolio.gain >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(portfolio.gain)} ({portfolio.roiPct}%)
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Record Investment Holding
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Holding Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
            <select value={form.assetType} onChange={(e) => setForm({ ...form, assetType: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              {INVESTMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input required type="number" min="1" placeholder="Invested Amount" value={form.investedAmount} onChange={(e) => setForm({ ...form, investedAmount: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
            <input required type="number" min="0" placeholder="Current Value" value={form.currentValue} onChange={(e) => setForm({ ...form, currentValue: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
            Add Holding
          </button>
        </form>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Portfolio Holdings
          </h3>
          {investments.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No investments recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {investments.map((inv) => {
                const gain = inv.currentValue - inv.investedAmount;
                return (
                  <li key={inv._id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100">{inv.name}</p>
                      <p className="text-xs text-slate-500">{inv.assetType} · Cost: {formatCurrency(inv.investedAmount)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">{formatCurrency(inv.currentValue)}</p>
                        <p className={`text-xs tabular-nums ${gain >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {gain >= 0 ? '+' : ''}{formatCurrency(gain)}
                        </p>
                      </div>
                      <button type="button" onClick={() => onDelete(inv._id)} aria-label={`Delete ${inv.name}`} className="text-slate-400 hover:text-red-500 p-1">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
