import { useState } from 'react';
import { CreditCard, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import { DEBT_TYPES, formatCurrency } from '../../utils/constants';

export default function DebtsTab({ debts, onCreate, onPay, onDelete }) {
  const [form, setForm] = useState({
    name: '',
    type: 'Personal Loan',
    principal: '',
    remainingBalance: '',
    interestRate: '9',
    emiAmount: '',
    dueDay: '5',
  });
  const [payAmounts, setPayAmounts] = useState({});

  async function handleAdd(e) {
    e.preventDefault();
    await onCreate({
      ...form,
      principal: Number(form.principal),
      remainingBalance: Number(form.remainingBalance || form.principal),
      interestRate: Number(form.interestRate || 0),
      emiAmount: Number(form.emiAmount || 0),
      dueDay: Number(form.dueDay || 5),
    });
    setForm({ name: '', type: 'Personal Loan', principal: '', remainingBalance: '', interestRate: '9', emiAmount: '', dueDay: '5' });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {debts.map((d) => {
          const paidPct = d.principal > 0 ? Math.min(100, Math.round(((d.principal - d.remainingBalance) / d.principal) * 100)) : 0;
          return (
            <div key={d._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{d.name}</h3>
                    <p className="text-xs text-slate-500">{d.type} · {d.interestRate}% APR · Due day {d.dueDay}</p>
                  </div>
                </div>
                <button type="button" onClick={() => onDelete(d._id)} aria-label={`Delete ${d.name}`} className="text-slate-400 hover:text-red-500 p-1">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Remaining: <strong className="text-red-600 dark:text-red-400">{formatCurrency(d.remainingBalance)}</strong></span>
                <span>EMI: <strong>{formatCurrency(d.emiAmount)}/mo</strong></span>
              </div>

              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${paidPct}%` }} />
              </div>

              {d.projection?.monthsToPayoff ? (
                <p className="text-xs text-slate-500">
                  Payoff projection: <strong>{d.projection.monthsToPayoff} months</strong> ({d.projection.payoffDate}) · Est. interest {formatCurrency(d.projection.totalInterest)}
                </p>
              ) : d.remainingBalance <= 0 ? (
                <p className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Paid Off!</p>
              ) : (
                <p className="text-xs text-amber-600">{d.projection?.warning || 'Set monthly EMI to calculate payoff.'}</p>
              )}

              {d.remainingBalance > 0 && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="number"
                    min="1"
                    placeholder={`EMI (${d.emiAmount || 1000})`}
                    value={payAmounts[d._id] ?? ''}
                    onChange={(e) => setPayAmounts({ ...payAmounts, [d._id]: e.target.value })}
                    className="flex-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const amt = Number(payAmounts[d._id] || d.emiAmount || 1000);
                      onPay(d._id, amt);
                      setPayAmounts({ ...payAmounts, [d._id]: '' });
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                  >
                    Record Payment
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Add Loan / Credit Card Debt
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <input required placeholder="Loan / Card Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
            {DEBT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input required type="number" min="1" placeholder="Principal" value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input type="number" min="0" placeholder="Remaining Balance" value={form.remainingBalance} onChange={(e) => setForm({ ...form, remainingBalance: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input type="number" min="0" step="0.1" placeholder="APR %" value={form.interestRate} onChange={(e) => setForm({ ...form, interestRate: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input type="number" min="0" placeholder="Monthly EMI" value={form.emiAmount} onChange={(e) => setForm({ ...form, emiAmount: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input type="number" min="1" max="31" placeholder="Due Day (1-31)" value={form.dueDay} onChange={(e) => setForm({ ...form, dueDay: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
          Add Debt Tracker
        </button>
      </form>
    </div>
  );
}
