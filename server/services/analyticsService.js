import { repos } from '../storage/repository.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfWeek(d) {
  const x = startOfDay(d);
  x.setDate(x.getDate() - x.getDay());
  return x;
}

function startOfMonth(year, monthIndex) {
  return new Date(year, monthIndex, 1, 0, 0, 0, 0);
}

function endOfMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
}

function toTimestamp(value) {
  return new Date(value).getTime();
}

export async function computeSummary(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  const y = targetYear || now.getFullYear();
  const mIdx = targetMonth ? targetMonth - 1 : now.getMonth();

  const todayStart = startOfDay(now).getTime();
  const weekStart = startOfWeek(now).getTime();
  const monthStart = startOfMonth(y, mIdx).getTime();
  const monthEnd = endOfMonth(y, mIdx).getTime();

  const [expenses, incomes, budgets] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
    repos.budgets.find({ userId, month: mIdx + 1, year: y }),
  ]);

  let totalIncome = 0;
  let monthIncome = 0;
  for (const inc of incomes) {
    const amt = Number(inc.amount) || 0;
    totalIncome += amt;
    const t = toTimestamp(inc.date);
    if (t >= monthStart && t <= monthEnd) {
      monthIncome += amt;
    }
  }

  let totalExpenses = 0;
  let monthExpenses = 0;
  let todayExpenses = 0;
  let weekExpenses = 0;

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    totalExpenses += amt;
    const t = toTimestamp(exp.date);
    if (t >= monthStart && t <= monthEnd) monthExpenses += amt;
    if (t >= todayStart) todayExpenses += amt;
    if (t >= weekStart) weekExpenses += amt;
  }

  const monthlyBudget = budgets.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const balance = totalIncome - totalExpenses;
  const remainingBudget = monthlyBudget - monthExpenses;

  return {
    totalIncome,
    totalExpenses,
    balance,
    monthlyBudget,
    remainingBudget,
    monthExpenses,
    monthIncome,
    todayExpenses,
    weekExpenses,
    budgetUtilization: monthlyBudget > 0 ? (monthExpenses / monthlyBudget) * 100 : 0,
    month: mIdx + 1,
    year: y,
  };
}

export async function computeCategories(userId, startDate = null, endDate = null) {
  const now = new Date();
  const start = startDate ? new Date(startDate) : startOfMonth(now.getFullYear(), now.getMonth());
  const end = endDate ? new Date(endDate) : endOfMonth(now.getFullYear(), now.getMonth());

  const expenses = await repos.expenses.find({ userId });
  const map = new Map();

  for (const exp of expenses) {
    const t = toTimestamp(exp.date);
    if (t < start.getTime() || t > end.getTime()) continue;
    const prev = map.get(exp.category) || { category: exp.category, total: 0, count: 0 };
    prev.total += Number(exp.amount) || 0;
    prev.count += 1;
    map.set(exp.category, prev);
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export async function computePaymentMethods(userId, startDate = null, endDate = null) {
  const now = new Date();
  const start = startDate ? new Date(startDate) : startOfMonth(now.getFullYear(), now.getMonth());
  const end = endDate ? new Date(endDate) : endOfMonth(now.getFullYear(), now.getMonth());

  const expenses = await repos.expenses.find({ userId });
  const map = new Map();

  for (const exp of expenses) {
    const t = toTimestamp(exp.date);
    if (t < start.getTime() || t > end.getTime()) continue;
    const method = exp.paymentMethod || 'Other';
    const prev = map.get(method) || { paymentMethod: method, total: 0, count: 0 };
    prev.total += Number(exp.amount) || 0;
    prev.count += 1;
    map.set(method, prev);
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export async function computeMonthly(userId) {
  const now = new Date();
  const start = new Date(now.getFullYear() - 1, now.getMonth(), 1).getTime();

  const [expenses, incomes] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
  ]);

  const map = new Map();

  const ensureSlot = (year, monthIndex) => {
    const sortKey = year * 100 + monthIndex;
    if (!map.has(sortKey)) {
      map.set(sortKey, {
        sortKey,
        label: `${MONTHS[monthIndex]} ${String(year).slice(2)}`,
        expenses: 0,
        income: 0,
      });
    }
    return map.get(sortKey);
  };

  for (const exp of expenses) {
    const d = new Date(exp.date);
    if (d.getTime() < start) continue;
    ensureSlot(d.getFullYear(), d.getMonth()).expenses += Number(exp.amount) || 0;
  }

  for (const inc of incomes) {
    const d = new Date(inc.date);
    if (d.getTime() < start) continue;
    ensureSlot(d.getFullYear(), d.getMonth()).income += Number(inc.amount) || 0;
  }

  return Array.from(map.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ label, expenses: e, income: i }) => ({ label, expenses: e, income: i }));
}

export async function computeTrends(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  const y = targetYear || now.getFullYear();
  const mIdx = targetMonth ? targetMonth - 1 : now.getMonth();
  const start = startOfMonth(y, mIdx).getTime();
  const end = endOfMonth(y, mIdx).getTime();

  const expenses = await repos.expenses.find({ userId });
  const byDay = new Map();

  for (const exp of expenses) {
    const d = new Date(exp.date);
    const t = d.getTime();
    if (t < start || t > end) continue;
    const day = d.getDate();
    byDay.set(day, (byDay.get(day) || 0) + (Number(exp.amount) || 0));
  }

  return Array.from(byDay.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([day, total]) => ({ day, total }));
}

export async function computeBudgetComparison(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  const m = targetMonth || now.getMonth() + 1;
  const y = targetYear || now.getFullYear();

  const budgets = await repos.budgets.find({ userId, month: m, year: y }, { sort: { category: 1 } });
  if (budgets.length === 0) return [];

  const start = startOfMonth(y, m - 1).getTime();
  const end = endOfMonth(y, m - 1).getTime();
  const expenses = await repos.expenses.find({ userId });

  const spendMap = new Map();
  for (const exp of expenses) {
    const t = toTimestamp(exp.date);
    if (t < start || t > end) continue;
    spendMap.set(exp.category, (spendMap.get(exp.category) || 0) + (Number(exp.amount) || 0));
  }

  return budgets.map((b) => {
    const actual = spendMap.get(b.category) || 0;
    const budget = Number(b.amount) || 0;
    return {
      _id: b._id,
      category: b.category,
      budget,
      actual,
      remaining: budget - actual,
      percentage: budget > 0 ? (actual / budget) * 100 : 0,
    };
  });
}
