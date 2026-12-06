import {
  TrendingUp, TrendingDown, Wallet, PiggyBank, Target,
} from 'lucide-react';
import { formatCurrency } from '../utils/constants';

export default function SummaryCards({ summary }) {
  const cards = [
    {
      label: 'Total Income',
      value: summary.totalIncome,
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      ring: 'ring-emerald-100/70 dark:ring-emerald-900/30',
    },
    {
      label: 'Total Expenses',
      value: summary.totalExpenses,
      icon: TrendingDown,
      color: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
      ring: 'ring-red-100/70 dark:ring-red-900/30',
    },
    {
      label: 'Current Balance',
      value: summary.balance,
      icon: Wallet,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      ring: 'ring-blue-100/70 dark:ring-blue-900/30',
    },
    {
      label: 'Monthly Budget',
      value: summary.monthlyBudget,
      icon: Target,
      color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
      ring: 'ring-purple-100/70 dark:ring-purple-900/30',
    },
    {
      label: 'Remaining Budget',
      value: summary.remainingBudget,
      icon: PiggyBank,
      color:
        summary.remainingBudget >= 0
          ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400'
          : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      ring:
        summary.remainingBudget >= 0
          ? 'ring-teal-100/70 dark:ring-teal-900/30'
          : 'ring-amber-100/70 dark:ring-amber-900/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 ring-4 ${c.ring} hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{c.label}</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 tabular-nums">
            {formatCurrency(c.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
