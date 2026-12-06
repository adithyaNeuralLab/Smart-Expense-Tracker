import { useEffect, useState } from 'react';
import { Lightbulb, Target, AlertCircle } from 'lucide-react';
import { aiService } from '../services/services';
import { formatCurrency } from '../utils/constants';
import HealthScoreCard from '../components/assistant/HealthScoreCard';
import BudgetForecastList from '../components/assistant/BudgetForecastList';
import AnomalyAlertsCard from '../components/assistant/AnomalyAlertsCard';
import FinancialChatbot from '../components/assistant/FinancialChatbot';

export default function AiAssistant() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    aiService
      .analysis()
      .then(setAnalysis)
      .catch(() => setError('Failed to load AI financial analysis'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">AI Financial Assistant</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Health score, budget overrun forecasting, anomaly detection, and natural-language insights
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Running AI diagnostics...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <HealthScoreCard analysis={analysis} />
            <BudgetForecastList
              forecasts={analysis?.budgetForecasts}
              projectedMonthSpend={analysis?.projectedMonthSpend}
            />
            <AnomalyAlertsCard anomalies={analysis?.anomalies} />

            {/* Personalized Recommendations & Goal Savings Plan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-emerald-600" aria-hidden="true" /> Personalized Recommendations
                </h2>
                <div className="space-y-2.5">
                  {(analysis?.recommendations || []).map((rec, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{rec.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{rec.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" aria-hidden="true" /> Goal Savings Targets
                </h2>
                {analysis?.goalRecommendations?.length ? (
                  <div className="space-y-2.5">
                    {analysis.goalRecommendations.map((g) => (
                      <div key={g._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{g.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Save <strong>{formatCurrency(g.recommendedMonthly)}/mo</strong> or{' '}
                          <strong>{formatCurrency(g.recommendedWeekly)}/wk</strong> ({g.daysLeft}d left)
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4">Add active savings goals to get weekly/monthly targets.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <FinancialChatbot />
          </div>
        </div>
      )}
    </div>
  );
}
