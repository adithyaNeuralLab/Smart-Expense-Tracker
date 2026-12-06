import { repos } from '../storage/repository.js';

function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function stdDev(arr, avg) {
  if (arr.length < 2) return 0;
  const variance = arr.reduce((s, x) => s + (x - avg) ** 2, 0) / arr.length;
  return Math.sqrt(variance);
}

export async function computeAiFinancialAnalysis(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  const y = targetYear || now.getFullYear();
  const mIdx = targetMonth ? targetMonth - 1 : now.getMonth();
  const monthStart = new Date(y, mIdx, 1, 0, 0, 0, 0).getTime();
  const monthEnd = new Date(y, mIdx + 1, 0, 23, 59, 59, 999).getTime();
  const daysInMonth = new Date(y, mIdx + 1, 0).getDate();
  const elapsedDays =
    y === now.getFullYear() && mIdx === now.getMonth() ? Math.max(1, now.getDate()) : daysInMonth;

  const [expenses, incomes, budgets, debts, goals, accounts, netWorthItems] = await Promise.all([
    repos.expenses.find({ userId }, { sort: { date: -1 } }),
    repos.income.find({ userId }),
    repos.budgets.find({ userId, month: mIdx + 1, year: y }),
    repos.debts.find({ userId }),
    repos.goals.find({ userId }),
    repos.accounts.find({ userId }),
    repos.netWorth.find({ userId }),
  ]);

  const monthExpenses = expenses.filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= monthStart && t <= monthEnd;
  });

  const monthIncome = incomes
    .filter((i) => {
      const t = new Date(i.date).getTime();
      return t >= monthStart && t <= monthEnd;
    })
    .reduce((s, i) => s + Number(i.amount || 0), 0);

  const totalMonthSpend = monthExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const dailyPace = totalMonthSpend / elapsedDays;
  const projectedMonthSpend = Math.round(dailyPace * daysInMonth);

  // 1. Budget Overrun Forecasting
  const catSpendMap = new Map();
  for (const exp of monthExpenses) {
    catSpendMap.set(exp.category, (catSpendMap.get(exp.category) || 0) + Number(exp.amount || 0));
  }

  const budgetForecasts = budgets.map((b) => {
    const spent = catSpendMap.get(b.category) || 0;
    const projected = Math.round((spent / elapsedDays) * daysInMonth);
    const willExceed = projected > b.amount;
    const recommendedAdjustment = willExceed ? Math.ceil(projected / 100) * 100 : b.amount;
    return {
      category: b.category,
      budget: b.amount,
      spent,
      projected,
      willExceed,
      overrunAmount: Math.max(0, projected - b.amount),
      recommendedBudget: recommendedAdjustment,
    };
  });

  // 2. Statistical Anomaly / Unusual Transaction Detection
  const byCatAmounts = new Map();
  for (const exp of expenses) {
    const list = byCatAmounts.get(exp.category) || [];
    list.push(Number(exp.amount || 0));
    byCatAmounts.set(exp.category, list);
  }

  const anomalies = [];
  for (const exp of monthExpenses) {
    const hist = byCatAmounts.get(exp.category) || [];
    if (hist.length < 3) continue;
    const avg = mean(hist);
    const sd = stdDev(hist, avg);
    const threshold = Math.max(avg * 1.85, avg + 1.5 * sd);
    if (Number(exp.amount) > threshold && Number(exp.amount) > 500) {
      anomalies.push({
        _id: exp._id,
        date: exp.date,
        category: exp.category,
        merchant: exp.merchant || exp.description || exp.category,
        amount: exp.amount,
        categoryAverage: Math.round(avg),
        reason: `${Math.round(((exp.amount - avg) / Math.max(1, avg)) * 100)}% above your usual ${exp.category} average`,
      });
    }
  }

  // 3. Emergency Fund Planner (6 months of monthly baseline expenses)
  const monthlyExpenseBaseline = totalMonthSpend > 0 ? totalMonthSpend : 20000;
  const recommendedEmergencyFund = Math.round(monthlyExpenseBaseline * 6);
  const liquidSavings =
    accounts
      .filter((a) => ['Cash', 'Bank', 'Savings', 'Digital Wallet'].includes(a.type))
      .reduce((s, a) => s + Number(a.balance || 0), 0) +
    netWorthItems
      .filter((n) => n.kind === 'asset' && ['Bank', 'Savings', 'Cash'].includes(n.category))
      .reduce((s, n) => s + Number(n.value || 0), 0);

  // 4. Financial Health Score (0-100)
  const totalIncomeAll = incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExpenseAll = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const savingsRate = monthIncome > 0
    ? ((monthIncome - totalMonthSpend) / monthIncome) * 100
    : totalIncomeAll > 0
      ? ((totalIncomeAll - totalExpenseAll) / totalIncomeAll) * 100
      : 0;

  const totalBudget = budgets.reduce((s, b) => s + Number(b.amount || 0), 0);
  const budgetAdherenceScore =
    totalBudget === 0
      ? 15
      : totalMonthSpend <= totalBudget
        ? 30
        : Math.max(0, 30 - Math.round(((totalMonthSpend - totalBudget) / totalBudget) * 40));

  const savingsScore = Math.max(0, Math.min(30, Math.round((savingsRate / 25) * 30)));
  const totalDebtBalance = debts.reduce((s, d) => s + Number(d.remainingBalance || 0), 0);
  const debtScore = totalDebtBalance === 0 ? 20 : Math.max(5, 20 - Math.min(15, Math.round(totalDebtBalance / 50000)));
  const emergencyRatio = recommendedEmergencyFund > 0 ? Math.min(1, liquidSavings / recommendedEmergencyFund) : 0;
  const emergencyScore = Math.round(emergencyRatio * 20);

  const healthScore = Math.max(10, Math.min(100, savingsScore + budgetAdherenceScore + debtScore + emergencyScore));

  // 5. Goal Savings Recommendations
  const goalRecommendations = goals
    .filter((g) => !g.completed)
    .map((g) => {
      const remaining = Math.max(0, Number(g.targetAmount) - Number(g.currentAmount || 0));
      const targetMs = g.targetDate ? new Date(g.targetDate).getTime() : now.getTime() + 180 * 86400000;
      const daysLeft = Math.max(7, Math.ceil((targetMs - now.getTime()) / 86400000));
      const monthsLeft = Math.max(1, daysLeft / 30);
      const weeksLeft = Math.max(1, daysLeft / 7);
      return {
        _id: g._id,
        name: g.name,
        remaining,
        daysLeft,
        recommendedMonthly: Math.ceil(remaining / monthsLeft),
        recommendedWeekly: Math.ceil(remaining / weeksLeft),
      };
    });

  // 6. Personalized Saving Recommendations
  const recommendations = [];
  if (savingsRate < 20) {
    recommendations.push({
      priority: 'high',
      title: 'Boost Monthly Savings Rate',
      detail: `Your current savings rate is ${Math.round(savingsRate)}%. Trimming top discretionary spending by 10% moves you closer to the 20% benchmark.`,
    });
  }
  const riskyBudgets = budgetForecasts.filter((f) => f.willExceed);
  if (riskyBudgets.length > 0) {
    recommendations.push({
      priority: 'high',
      title: `${riskyBudgets[0].category} Budget Forecast Alert`,
      detail: `At your current pace (${Math.round(dailyPace)}/day overall), ${riskyBudgets[0].category} is projected to reach ${riskyBudgets[0].projected} vs budget ${riskyBudgets[0].budget}.`,
    });
  }
  if (anomalies.length > 0) {
    recommendations.push({
      priority: 'medium',
      title: 'Review Unusual Transactions',
      detail: `${anomalies.length} transaction(s) this month exceeded your historical category baseline.`,
    });
  }
  if (emergencyRatio < 0.5) {
    recommendations.push({
      priority: 'medium',
      title: 'Strengthen Emergency Cushion',
      detail: `Aim for ${recommendedEmergencyFund} (6 months of baseline expenses). Automate a weekly transfer toward your safety net.`,
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'low',
      title: 'Strong Financial Trajectory',
      detail: 'Your budgets, savings rate, and spending stability are well aligned this month.',
    });
  }

  // 7. Spending Heatmap (day 1..daysInMonth) & Merchant Analysis + Recurring vs Non-recurring
  const heatmap = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, amount: 0, count: 0 }));
  const merchantMap = new Map();
  let recurringSpend = 0;
  let nonRecurringSpend = 0;

  for (const exp of monthExpenses) {
    const dayIdx = new Date(exp.date).getDate() - 1;
    if (heatmap[dayIdx]) {
      heatmap[dayIdx].amount += Number(exp.amount || 0);
      heatmap[dayIdx].count += 1;
    }
    const merch = (exp.merchant || exp.description || exp.category || 'General').trim();
    const prevM = merchantMap.get(merch) || { merchant: merch, total: 0, count: 0 };
    prevM.total += Number(exp.amount || 0);
    prevM.count += 1;
    merchantMap.set(merch, prevM);

    if (exp.recurringId || exp.isSubscription) recurringSpend += Number(exp.amount || 0);
    else nonRecurringSpend += Number(exp.amount || 0);
  }

  const topMerchants = Array.from(merchantMap.values()).sort((a, b) => b.total - a.total).slice(0, 8);

  return {
    healthScore,
    scoreBreakdown: {
      savingsScore,
      budgetAdherenceScore,
      debtScore,
      emergencyScore,
    },
    monthSpend: totalMonthSpend,
    monthIncome,
    projectedMonthSpend,
    dailyAverage: Math.round(dailyPace),
    savingsRate: Math.round(savingsRate * 10) / 10,
    budgetForecasts,
    anomalies,
    emergencyFund: {
      recommended: recommendedEmergencyFund,
      currentLiquid: liquidSavings,
      coverageMonths: Math.round((liquidSavings / Math.max(1, monthlyExpenseBaseline)) * 10) / 10,
      progressPct: Math.min(100, Math.round((liquidSavings / Math.max(1, recommendedEmergencyFund)) * 100)),
    },
    goalRecommendations,
    recommendations,
    heatmap,
    topMerchants,
    recurringVsNonRecurring: {
      recurring: recurringSpend,
      nonRecurring: nonRecurringSpend,
    },
  };
}
