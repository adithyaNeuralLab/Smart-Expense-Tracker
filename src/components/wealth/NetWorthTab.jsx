import { useState } from 'react';
import { ShieldCheck, Trash2, Plus } from 'lucide-react';
import { NET_WORTH_CATEGORIES, formatCurrency } from '../../utils/constants';

export default function NetWorthTab({ netWorthData, emergencyFund, onCreateItem, onDeleteItem }) {
  const [form, setForm] = useState({ name: '', kind: 'asset', category: 'Property', value: '', notes: '' });
  const summary = netWorthData?.summary;
  const items = netWorthData?.items || [];

  async function handleAdd(e) {
    e.preventDefault();
    await onCreateItem({ ...form, value: Number(form.value) });
    setForm({ name: '', kind: 'asset', category: 'Property', value: '', notes: '' });
  }

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Total Assets</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
              {formatCurrency(summary.totalAssets)}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Total Liabilities</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">
              {formatCurrency(summary.totalLiabilities)}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs text-slate-500">Net Worth</p>
            <p className={`text-2xl font-bold tabular-nums mt-1 ${summary.netWorth >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-600'}`}>
              {formatCurrency(summary.netWorth)}
            </p>
          </div>
        </div>
      )}

      {emergencyFund && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Emergency Fund Planner (6-Month Target)</h3>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {emergencyFund.coverageMonths} months covered ({emergencyFund.progressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${emergencyFund.progressPct}%` }} />
          </div>
          <p className="text-xs text-slate-500">
            Liquid cash & savings: <strong>{formatCurrency(emergencyFund.currentLiquid)}</strong> / Recommended:{' '}
            <strong>{formatCurrency(emergencyFund.recommended)}</strong>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Add Asset or Liability
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Item Name (e.g., Gold, Bike Loan)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              <option value="asset">Asset</option>
              <option value="liability">Liability</option>
            </select>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              {NET_WORTH_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required type="number" min="0" step="1" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
            Save Item
          </button>
        </form>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-3">Manual Assets & Liabilities</h3>
          {items.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No manual items added. Accounts, investments, goals, and debts are included automatically.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {items.map((item) => (
                <li key={item._id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{item.kind} · {item.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold tabular-nums ${item.kind === 'asset' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(item.value)}
                    </span>
                    <button type="button" onClick={() => onDeleteItem(item._id)} aria-label={`Delete ${item.name}`} className="text-slate-400 hover:text-red-500 p-1">
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
