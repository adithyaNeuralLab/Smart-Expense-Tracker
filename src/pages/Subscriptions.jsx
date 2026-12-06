import { useEffect, useState } from 'react';
import { CreditCard, Bell, AlertTriangle } from 'lucide-react';
import { aiService } from '../services/services';
import { formatCurrency, formatDate } from '../utils/constants';

export default function Subscriptions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiService.subscriptions().then(setData).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Subscription Management</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Auto-detected subscriptions, annual cost breakdown, and renewal alerts
        </p>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-400 text-sm">Scanning subscriptions...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500">Monthly Subscription Spend</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 tabular-nums mt-1">
                {formatCurrency(data?.monthlyTotal || 0)}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500">Annualized Cost</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">
                {formatCurrency(data?.annualTotal || 0)}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500">Renewing in 14 Days</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-1">
                {data?.upcomingRenewals?.length || 0}
              </p>
            </div>
          </div>

          {data?.unusedWarnings?.length > 0 && (
            <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-sm text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>
                {data.unusedWarnings.length} subscription(s) appear paused or inactive for 45+ days — review to avoid surprise charges.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.subscriptions || []).map((sub) => (
              <div key={sub._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{sub.name}</h3>
                      <p className="text-xs text-slate-500 capitalize">{sub.category} · {sub.frequency}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                    {formatCurrency(sub.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1">
                    <Bell className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                    Next: {formatDate(sub.nextRunDate)}
                  </span>
                  <span>{formatCurrency(sub.annualCost)}/yr</span>
                </div>
              </div>
            ))}
            {(!data?.subscriptions || data.subscriptions.length === 0) && (
              <div className="md:col-span-3 text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-sm text-slate-400">
                No subscriptions detected yet. Mark expenses as subscriptions or add recurring rules.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
