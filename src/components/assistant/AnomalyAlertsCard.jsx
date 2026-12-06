import { ShieldAlert, Check } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/constants';

export default function AnomalyAlertsCard({ anomalies = [] }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert className="w-5 h-5 text-red-500" aria-hidden="true" />
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Unusual Transaction Detector</h2>
      </div>
      {anomalies.length === 0 ? (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-sm">
          <Check className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>No unusual spending spikes detected this month.</span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {anomalies.map((a) => (
            <div key={a._id} className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {a.merchant} <span className="text-xs text-slate-500">({a.category} · {formatDate(a.date)})</span>
                </p>
                <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">{a.reason}</p>
              </div>
              <span className="text-sm font-bold text-red-600 dark:text-red-400 tabular-nums whitespace-nowrap">
                {formatCurrency(a.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
