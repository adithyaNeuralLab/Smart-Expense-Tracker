import { useState } from 'react';
import { Wallet, ArrowLeftRight, Trash2, Plus } from 'lucide-react';
import { ACCOUNT_TYPES, formatCurrency } from '../../utils/constants';

export default function AccountsTab({ accounts, onCreate, onDelete, onTransfer }) {
  const [form, setForm] = useState({ name: '', type: 'Bank', balance: '', institution: '', lastFour: '' });
  const [transfer, setTransfer] = useState({ fromAccountId: '', toAccountId: '', amount: '' });

  async function handleAdd(e) {
    e.preventDefault();
    await onCreate({ ...form, balance: Number(form.balance || 0) });
    setForm({ name: '', type: 'Bank', balance: '', institution: '', lastFour: '' });
  }

  async function handleTransfer(e) {
    e.preventDefault();
    await onTransfer({ ...transfer, amount: Number(transfer.amount) });
    setTransfer({ fromAccountId: '', toAccountId: '', amount: '' });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((a) => (
          <div key={a._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{a.name}</h3>
                  <p className="text-xs text-slate-500">
                    {a.type} {a.institution ? `· ${a.institution}` : ''} {a.lastFour ? `•••• ${a.lastFour}` : ''}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => onDelete(a._id)} aria-label={`Delete ${a.name}`} className="text-slate-400 hover:text-red-500 p-1">
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className={`text-xl font-bold mt-4 tabular-nums ${a.balance < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'}`}>
              {formatCurrency(a.balance)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Add Account / Wallet
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Account Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="number" step="0.01" placeholder="Balance" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
            <input placeholder="Bank / Provider" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
            Add Account
          </button>
        </form>

        <form onSubmit={handleTransfer} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <ArrowLeftRight className="w-4 h-4 text-blue-600" aria-hidden="true" /> Transfer Between Accounts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select required value={transfer.fromAccountId} onChange={(e) => setTransfer({ ...transfer, fromAccountId: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              <option value="">From...</option>
              {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
            </select>
            <select required value={transfer.toAccountId} onChange={(e) => setTransfer({ ...transfer, toAccountId: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              <option value="">To...</option>
              {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
            </select>
            <input required type="number" min="1" step="0.01" placeholder="Amount" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <button type="submit" disabled={accounts.length < 2} className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg">
            Transfer Funds
          </button>
        </form>
      </div>
    </div>
  );
}
