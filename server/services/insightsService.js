import { repos } from '../storage/repository.js';

export async function generateInsights(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  const y = targetYear || now.getFullYear();
  const mIdx = targetMonth ? targetMonth - 1 : now.getMonth();

  const thisMonthStart = new Date(y, mIdx, 1, 0, 0, 0, 0).getTime();
  const thisMonthEnd = new Date(y, mIdx + 1, 0, 23, 59, 59, 999).getTime();
  const lastMonthStart = new Date(y, mIdx - 1, 1, 0, 0, 0, 0).getTime();
  const lastMonthEnd = new Date(y, mIdx, 0, 23, 59, 59, 999).getTime();

  const [expenses, incomes, budgets, goals] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
    repos.budgets.find({ userId, month: mIdx + 1, year: y }),
    repos.goals.find({ userId }),
  ]);

  const thisMonthCatMap = new Map();
  const lastMonthCatMap = new Map();
  const paymentMethodMap = new Map();

  let thisMonthTotal = 0;
  let lastMonthTotal = 0;
  let totalExpenseAll = 0;
  let weekendSpend = 0;
  let weekdaySpend = 0;

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    totalExpenseAll += amt;
    const d = new Date(exp.date);
    const t = d.getTime();

    if (t >= thisMonthStart && t <= thisMonthEnd) {
      thisMonthTotal += amt;
      thisMonthCatMap.set(exp.category, (thisMonthCatMap.get(exp.category) || 0) + amt);
      const pm = exp.paymentMethod || 'Other';
      paymentMethodMap.set(pm, (paymentMethodMap.get(pm) || 0) + amt);
      const dayOfWeek = d.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) weekendSpend += amt;
      else weekdaySpend += amt;
    } else if (t >= lastMonthStart && t <= lastMonthEnd) {
      lastMonthTotal += amt;
      lastMonthCatMap.set(exp.category, (lastMonthCatMap.get(exp.category) || 0) + amt);
    }
  }

  let totalIncomeAll = 0;
  let monthIncome = 0;
  for (const inc of incomes) {
    const amt = Number(inc.amount) || 0;
    totalIncomeAll += amt;
    const t = new Date(inc.date).getTime();
    if (t >= thisMonthStart && t <= thisMonthEnd) {
      monthIncome += amt;
    }
  }

  const thisMonthCategories = Array.from(thisMonthCatMap.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const monthlyBudget = budgets.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const budgetUtilization = monthlyBudget > 0 ? (thisMonthTotal / monthlyBudget) * 100 : 0;

  const savings = totalIncomeAll - totalExpenseAll;
  const savingsRate = totalIncomeAll > 0 ? (savings / totalIncomeAll) * 100 : 0;
  const daysInMonth = new Date(y, mIdx + 1, 0).getDate();
  const avgDaily = thisMonthTotal / daysInMonth;

  const increasedCategories = thisMonthCategories
    .filter((c) => (lastMonthCatMap.get(c.category) || 0) < c.amount && c.amount > 0)
    .map((c) => ({
      category: c.category,
      thisMonth: c.amount,
      lastMonth: lastMonthCatMap.get(c.category) || 0,
    }));

  const topPaymentMethodEntry = Array.from(paymentMethodMap.entries()).sort((a, b) => b[1] - a[1])[0];
  const activeGoals = goals.filter((g) => !g.completed);
  const completedGoals = goals.filter((g) => g.completed);

  return {
    highestCategory: thisMonthCategories[0] || null,
    thisMonthTotal,
    lastMonthTotal,
    monthIncome,
    monthlyBudget,
    budgetUtilization,
    savings,
    savingsRate,
    avgDaily,
    increasedCategories,
    spendingUp: thisMonthTotal > lastMonthTotal && lastMonthTotal > 0,
    withinBudget: monthlyBudget > 0 && thisMonthTotal <= monthlyBudget,
    topPaymentMethod: topPaymentMethodEntry
      ? { method: topPaymentMethodEntry[0], amount: topPaymentMethodEntry[1] }
      : null,
    weekendSpend,
    weekdaySpend,
    goalsSummary: {
      total: goals.length,
      active: activeGoals.length,
      completed: completedGoals.length,
    },
  };
}
