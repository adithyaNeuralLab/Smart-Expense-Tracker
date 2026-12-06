import { repos } from '../storage/repository.js';
import { EXPENSE_CATEGORIES } from '../middleware/validate.js';
import { computeAiFinancialAnalysis } from './aiAnalyticsService.js';
import { computeNetWorthSummary } from './netWorthService.js';
import { analyzeSubscriptions } from './subscriptionService.js';

const CURRENCY_SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };

function fmt(amount, currency = 'INR') {
  const sym = CURRENCY_SYMBOLS[currency] || '₹';
  return `${sym}${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

export async function answerFinancialQuestion(userId, rawQuery, currency = 'INR') {
  const query = String(rawQuery || '').trim();
  const lower = query.toLowerCase();
  if (!query) {
    return { reply: 'Ask me anything about your expenses, budgets, goals, affordability, subscriptions, or net worth.', intent: 'empty' };
  }

  const [expenses, incomes, budgets, goals, debts] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
    repos.budgets.find({ userId }),
    repos.goals.find({ userId }),
    repos.debts.find({ userId }),
  ]);

  const now = new Date();
  const isLastMonth = lower.includes('last month') || lower.includes('previous month');
  const targetYear = isLastMonth && now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const targetMonthIdx = isLastMonth ? (now.getMonth() === 0 ? 11 : now.getMonth() - 1) : now.getMonth();
  const periodLabel = isLastMonth ? 'last month' : 'this month';

  const startMs = new Date(targetYear, targetMonthIdx, 1).getTime();
  const endMs = new Date(targetYear, targetMonthIdx + 1, 0, 23, 59, 59, 999).getTime();

  const periodExpenses = expenses.filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= startMs && t <= endMs;
  });

  // 1. Affordability check: "Can I afford a purchase of 10,000?"
  const affordMatch = lower.match(/afford[^\d]*([\d,]+(?:\.\d+)?)/i) || lower.match(/buy[^\d]*([\d,]+(?:\.\d+)?)/i);
  if (affordMatch) {
    const price = Number(affordMatch[1].replace(/,/g, ''));
    const totalIncome = incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const balance = totalIncome - totalExpenses;

    const currentBudgets = budgets.filter((b) => b.month === now.getMonth() + 1 && b.year === now.getFullYear());
    const totalBudget = currentBudgets.reduce((s, b) => s + Number(b.amount || 0), 0);
    const monthSpend = expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, e) => s + Number(e.amount || 0), 0);
    const budgetRemaining = totalBudget - monthSpend;
    const monthlyDebt = debts.reduce((s, d) => s + Number(d.emiAmount || d.minimumPayment || 0), 0);

    const comfortable = balance >= price * 1.5 && (totalBudget === 0 || budgetRemaining >= price);
    const verdict = comfortable
      ? `Yes, you can comfortably afford ${fmt(price, currency)}.`
      : balance >= price
        ? `You have the balance for ${fmt(price, currency)}, though it is tight against your remaining monthly budget or obligations.`
        : `Not recommended right now — ${fmt(price, currency)} exceeds your current net balance of ${fmt(balance, currency)}.`;

    return {
      intent: 'affordability',
      reply: `${verdict} Current balance: ${fmt(balance, currency)}${
        totalBudget > 0 ? `, remaining monthly budget: ${fmt(budgetRemaining, currency)}` : ''
      }${monthlyDebt > 0 ? `, monthly EMI/debt commitments: ${fmt(monthlyDebt, currency)}` : ''}.`,
    };
  }

  // 2. Category spending query: "How much did I spend on food last month?"
  const matchedCat = EXPENSE_CATEGORIES.find((c) => lower.includes(c.toLowerCase()));
  if (matchedCat && (lower.includes('spend') || lower.includes('spent') || lower.includes('much') || lower.includes('total'))) {
    const catExpenses = periodExpenses.filter((e) => e.category === matchedCat);
    const total = catExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    return {
      intent: 'category_spend',
      reply: `You spent ${fmt(total, currency)} on ${matchedCat} ${periodLabel} across ${catExpenses.length} transaction(s).`,
    };
  }

  // 3. Highest category query
  if (lower.includes('highest') || lower.includes('top category') || lower.includes('most')) {
    const byCat = new Map();
    for (const e of periodExpenses) {
      byCat.set(e.category, (byCat.get(e.category) || 0) + Number(e.amount || 0));
    }
    const top = Array.from(byCat.entries()).sort((a, b) => b[1] - a[1])[0];
    if (!top) {
      return { intent: 'highest_category', reply: `No expenses recorded for ${periodLabel} yet.` };
    }
    return {
      intent: 'highest_category',
      reply: `Your highest spending category ${periodLabel} is ${top[0]} at ${fmt(top[1], currency)}.`,
    };
  }

  // 4. Goal savings recommendation query
  if (lower.includes('goal') || lower.includes('save every month') || lower.includes('reach')) {
    const analysis = await computeAiFinancialAnalysis(userId);
    if (analysis.goalRecommendations.length === 0) {
      return {
        intent: 'goal_plan',
        reply: 'You have no active incomplete savings goals. Create one in Savings Goals to get monthly saving targets!',
      };
    }
    const matchedGoal =
      analysis.goalRecommendations.find((g) => lower.includes(g.name.toLowerCase())) ||
      analysis.goalRecommendations[0];
    return {
      intent: 'goal_plan',
      reply: `To reach "${matchedGoal.name}" (${fmt(matchedGoal.remaining, currency)} remaining over ~${matchedGoal.daysLeft} days), save about ${fmt(matchedGoal.recommendedMonthly, currency)}/month (${fmt(matchedGoal.recommendedWeekly, currency)}/week).`,
    };
  }

  // 5. Net worth query
  if (lower.includes('net worth') || lower.includes('assets') || lower.includes('liabilities')) {
    const nw = await computeNetWorthSummary(userId);
    return {
      intent: 'net_worth',
      reply: `Your current Net Worth is ${fmt(nw.netWorth, currency)} (Assets: ${fmt(nw.totalAssets, currency)}, Liabilities & Debt: ${fmt(nw.totalLiabilities, currency)}).`,
    };
  }

  // 6. Subscriptions query
  if (lower.includes('subscription') || lower.includes('renew')) {
    const subs = await analyzeSubscriptions(userId);
    return {
      intent: 'subscriptions',
      reply: `You have ${subs.subscriptions.length} tracked subscription(s) totaling ${fmt(subs.monthlyTotal, currency)}/month (${fmt(subs.annualTotal, currency)}/year). ${subs.upcomingRenewals.length} renewal(s) are coming up in the next 14 days.`,
    };
  }

  // 7. Health score / forecast / summary fallback
  const analysis = await computeAiFinancialAnalysis(userId);
  return {
    intent: 'summary',
    reply: `Here is your snapshot: Financial Health Score is ${analysis.healthScore}/100. This month you have spent ${fmt(analysis.monthSpend, currency)} against income of ${fmt(analysis.monthIncome, currency)} (projected month-end spend: ${fmt(analysis.projectedMonthSpend, currency)}).`,
  };
}
