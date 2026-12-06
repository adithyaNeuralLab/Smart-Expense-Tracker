import { Award, Calendar, PiggyBank, TrendingUp } from 'lucide-react';
import { formatCurrency, monthName } from '../../utils/constants';

export default function MetricGrid({ highestCategory, avgDaily, insights, selectedMonth }) {
  const cards = [
    {
      icon: Award,
      label: 'Highest Category',
      value: highestCategory ? highestCategory.category : '—',
      sub: highestCategory ? formatCurrency(highestCategory.total) : 'No data',
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      icon: Calendar,
      label: 'Avg Daily Spending',
      value: formatCurrency(avgDaily),
      sub: `${monthName(selectedMonth - 1)} average`,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    },
    {
      icon: PiggyBank,
      label: 'Total Net Savings',
      value: formatCurrency(insights?.savings || 0),
      sub: `${Math.round(insights?.savingsRate || 0)}% overall savings rate`,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      icon: TrendingUp,
      label: 'Selected Month Spending',
      value: formatCurrency(insights?.thisMonthTotal || 0),
      sub: insights?.spendingUp ? 'Up from previous month' : 'At or below previous month',
      color: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color} mb-3`}>
            <c.icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{c.label}</p>
          <p className="text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">{c.value}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
