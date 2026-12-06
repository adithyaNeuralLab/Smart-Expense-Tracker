import { Award, ArrowUp, ArrowDown, AlertCircle, PiggyBank, TrendingUp, CreditCard, Lightbulb, Target } from 'lucide-react';
import { formatCurrency } from '../../utils/constants';

export default function SmartInsightsPanel({ insights }) {
  if (!insights) return null;

  const tips = [];

  if (insights.highestCategory) {
    tips.push({
      icon: Award,
      color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/60',
      text: `Your highest spending category is ${insights.highestCategory.category} at ${formatCurrency(insights.highestCategory.amount)}.`,
    });
  }

  if (insights.increasedCategories?.length > 0) {
    const top = insights.increasedCategories[0];
    tips.push({
      icon: ArrowUp,
      color: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/60',
      text: `${top.category} spending increased from ${formatCurrency(top.lastMonth)} to ${formatCurrency(top.thisMonth)} compared to last month.`,
    });
  }

  if (insights.monthlyBudget > 0) {
    if (insights.budgetUtilization >= 100) {
      tips.push({
        icon: AlertCircle,
        color: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/60',
        text: `Monthly budget exceeded (${Math.round(insights.budgetUtilization)}% of ${formatCurrency(insights.monthlyBudget)} used).`,
      });
    } else if (insights.budgetUtilization >= 85) {
      tips.push({
        icon: AlertCircle,
        color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/60',
        text: `You have used ${Math.round(insights.budgetUtilization)}% of your ${formatCurrency(insights.monthlyBudget)} monthly budget.`,
      });
    } else {
      tips.push({
        icon: PiggyBank,
        color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/60',
        text: `Healthy pacing: ${Math.round(insights.budgetUtilization)}% of your ${formatCurrency(insights.monthlyBudget)} budget used.`,
      });
    }
  }

  tips.push({
    icon: TrendingUp,
    color:
      insights.savingsRate >= 20
        ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/60'
        : 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/60',
    text: `Your overall savings rate is ${Math.round(insights.savingsRate)}%. ${
      insights.savingsRate >= 20 ? 'Great discipline!' : 'Aim for at least 20% of income saved.'
    }`,
  });

  if (insights.topPaymentMethod) {
    tips.push({
      icon: CreditCard,
      color: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-950/60',
      text: `Most used payment rail this month: ${insights.topPaymentMethod.method} (${formatCurrency(insights.topPaymentMethod.amount)}).`,
    });
  }

  if (insights.goalsSummary?.total > 0) {
    tips.push({
      icon: Target,
      color: 'text-teal-600 bg-teal-50 dark:text-teal-400 dark:bg-teal-950/60',
      text: `Savings Goals: ${insights.goalsSummary.completed} completed, ${insights.goalsSummary.active} actively in progress.`,
    });
  } else if (insights.lastMonthTotal > 0) {
    tips.push({
      icon: ArrowDown,
      color: insights.spendingUp ? 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/60' : 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/60',
      text: `Monthly comparison: ${formatCurrency(insights.thisMonthTotal)} vs ${formatCurrency(insights.lastMonthTotal)} last month.`,
    });
  }

  return (
    <div className="bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">Smart Financial Insights</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Auto-generated from your transactions, budgets, and goals</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {tips.map((tip, i) => (
          <div key={i} className="flex items-start gap-3 bg-white dark:bg-slate-800/80 rounded-xl p-3.5 border border-slate-100 dark:border-slate-700/60">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${tip.color}`}>
              <tip.icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{tip.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
