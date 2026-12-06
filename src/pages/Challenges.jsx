import { useEffect, useState } from 'react';
import { Trophy, Award, Flame, CheckCircle2 } from 'lucide-react';
import { aiService } from '../services/services';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

export default function Challenges() {
  const [data, setData] = useState(null);
  const { toast, show, dismiss } = useToast();

  async function load() {
    const res = await aiService.gamification();
    setData(res);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleCheckIn(challengeId) {
    const updated = await aiService.progressChallenge(challengeId);
    setData(updated);
    show('Challenge check-in recorded! +25 points');
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Savings Challenges & Badges</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Build healthy money habits with no-spend streaks, weekly challenges, and milestones
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-amber-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Reward Points</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 tabular-nums">{data?.points || 0} pts</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
            <Flame className="w-6 h-6 text-emerald-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500">No-Spend Days This Month</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {data?.noSpendDaysThisMonth || 0} days
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Active Challenges</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(data?.challenges || []).map((c) => {
            const pct = Math.min(100, Math.round(((c.completedDays || 0) / c.targetDays) * 100));
            return (
              <div key={c._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">{c.title}</h3>
                  <span className="text-xs font-medium text-emerald-600">{c.completedDays}/{c.targetDays}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                {c.status === 'completed' ? (
                  <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Challenge Completed!
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCheckIn(c._id)}
                    className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                  >
                    Log Progress (+25 pts)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Achievement Badges</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(data?.badges || []).map((b) => (
            <div
              key={b.id}
              className={`p-4 rounded-xl border ${
                b.unlocked
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-800 opacity-55'
              }`}
            >
              <Award className={`w-6 h-6 mb-2 ${b.unlocked ? 'text-emerald-600' : 'text-slate-400'}`} aria-hidden="true" />
              <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{b.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{b.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
