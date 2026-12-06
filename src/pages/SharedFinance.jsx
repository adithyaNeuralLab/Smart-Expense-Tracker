import { useEffect, useState } from 'react';
import { Users, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { collabService } from '../services/services';
import { formatCurrency } from '../utils/constants';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

export default function SharedFinance() {
  const [groups, setGroups] = useState([]);
  const [groupForm, setGroupForm] = useState({ name: '', sharedBudget: '', membersText: 'You, Alex, Priya' });
  const [splitForms, setSplitForms] = useState({});
  const { toast, show, dismiss } = useToast();

  async function load() {
    const data = await collabService.groups();
    setGroups(data);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleCreateGroup(e) {
    e.preventDefault();
    const members = groupForm.membersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name, i) => ({ name, role: i === 0 ? 'owner' : 'member' }));
    await collabService.createGroup({
      name: groupForm.name,
      sharedBudget: Number(groupForm.sharedBudget || 0),
      members,
    });
    setGroupForm({ name: '', sharedBudget: '', membersText: 'You, Alex, Priya' });
    show('Shared group created');
    load();
  }

  async function handleAddSplit(groupId, e) {
    e.preventDefault();
    const sf = splitForms[groupId] || {};
    await collabService.addGroupExpense(groupId, {
      description: sf.description,
      amount: Number(sf.amount),
      paidBy: sf.paidBy,
    });
    setSplitForms({ ...splitForms, [groupId]: {} });
    show('Shared expense recorded');
    load();
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Shared & Family Finance</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Split bills with roommates or family, track role-based groups, and settle balances
        </p>
      </div>

      <form onSubmit={handleCreateGroup} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Create Family / Roommate Group
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Group Name" value={groupForm.name} onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input type="number" min="0" placeholder="Shared Monthly Budget" value={groupForm.sharedBudget} onChange={(e) => setGroupForm({ ...groupForm, sharedBudget: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          <input required placeholder="Members (comma-separated)" value={groupForm.membersText} onChange={(e) => setGroupForm({ ...groupForm, membersText: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
          Create Group
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {groups.map((g) => {
          const sf = splitForms[g._id] || { paidBy: g.members?.[0]?.name || '' };
          const totalGroupSpend = (g.expenses || []).reduce((s, e) => s + Number(e.amount || 0), 0);
          return (
            <div key={g._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">{g.name}</h3>
                    <p className="text-xs text-slate-500">
                      Spent: {formatCurrency(totalGroupSpend)} {g.sharedBudget > 0 ? `/ ${formatCurrency(g.sharedBudget)} budget` : ''}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={async () => { await collabService.deleteGroup(g._id); show('Group deleted'); load(); }} aria-label={`Delete ${g.name}`} className="text-slate-400 hover:text-red-500 p-1">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(g.balances || []).map((b) => (
                  <span key={b.name} className={`text-xs px-2.5 py-1 rounded-full font-medium ${b.net >= 0 ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300' : 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'}`}>
                    {b.name}: {b.net >= 0 ? `Gets ${formatCurrency(b.net)}` : `Owes ${formatCurrency(Math.abs(b.net))}`}
                  </span>
                ))}
              </div>

              <form onSubmit={(e) => handleAddSplit(g._id, e)} className="grid grid-cols-3 gap-2">
                <input required placeholder="Expense note" value={sf.description || ''} onChange={(e) => setSplitForms({ ...splitForms, [g._id]: { ...sf, description: e.target.value } })} className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-xs" />
                <input required type="number" min="1" placeholder="Amount" value={sf.amount || ''} onChange={(e) => setSplitForms({ ...splitForms, [g._id]: { ...sf, amount: e.target.value } })} className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-xs" />
                <div className="flex gap-1">
                  <select value={sf.paidBy || g.members?.[0]?.name || ''} onChange={(e) => setSplitForms({ ...splitForms, [g._id]: { ...sf, paidBy: e.target.value } })} className="flex-1 px-2 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-xs">
                    {(g.members || []).map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
                  </select>
                  <button type="submit" className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs">Split</button>
                </div>
              </form>

              <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {(g.expenses || []).map((exp) => (
                  <li key={exp._id} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-800 dark:text-slate-100">{exp.description}</span>
                      <span className="text-slate-500 ml-1.5">paid by {exp.paidBy}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums">{formatCurrency(exp.amount)}</span>
                      {exp.settled ? (
                        <span className="text-emerald-600 inline-flex items-center gap-0.5"><CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Settled</span>
                      ) : (
                        <button type="button" onClick={async () => { await collabService.settleExpense(g._id, exp._id); load(); }} className="text-blue-600 hover:underline">
                          Settle
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
