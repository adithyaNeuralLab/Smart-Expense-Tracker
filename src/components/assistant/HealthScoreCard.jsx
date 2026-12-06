import { HeartPulse } from 'lucide-react';

export default function HealthScoreCard({ analysis }) {
  if (!analysis) return null;
  const score = analysis.healthScore || 0;
  const grade =
    score >= 80 ? { label: 'Excellent', color: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' }
      : score >= 60 ? { label: 'Good', color: 'text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' }
        : score >= 40 ? { label: 'Fair', color: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' }
          : { label: 'Needs Attention', color: 'text-red-600 dark:text-red-400', bar: 'bg-red-500' };

  const b = analysis.scoreBreakdown || {};

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Monthly Financial Health Score</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Composite of savings, budget, debt & emergency fund</p>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-3xl font-bold tabular-nums ${grade.color}`}>{score}</span>
          <span className="text-xs text-slate-400 ml-1">/ 100</span>
          <p className={`text-xs font-semibold ${grade.color}`}>{grade.label}</p>
        </div>
      </div>

      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
        <div className={`h-full ${grade.bar} rounded-full transition-all`} style={{ width: `${score}%` }} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <MiniScore label="Savings Rate" value={`${b.savingsScore || 0}/30`} />
        <MiniScore label="Budget Discipline" value={`${b.budgetAdherenceScore || 0}/30`} />
        <MiniScore label="Debt Control" value={`${b.debtScore || 0}/20`} />
        <MiniScore label="Emergency Cushion" value={`${b.emergencyScore || 0}/20`} />
      </div>
    </div>
  );
}

function MiniScore({ label, value }) {
  return (
    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
      <p className="text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5 tabular-nums">{value}</p>
    </div>
  );
}
