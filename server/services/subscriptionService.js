import { repos } from '../storage/repository.js';

const SUBSCRIPTION_KEYWORDS = ['netflix', 'spotify', 'prime', 'youtube', 'hotstar', 'icloud', 'adobe', 'chatgpt', 'gym', 'broadband', 'internet', 'subscription', 'membership'];

export async function analyzeSubscriptions(userId) {
  const [recurringRules, expenses] = await Promise.all([
    repos.recurring.find({ userId }),
    repos.expenses.find({ userId }, { sort: { date: -1 } }),
  ]);

  const now = new Date();
  const subscriptions = [];
  const seenNames = new Set();

  // 1. Tracked recurring expense rules
  for (const rule of recurringRules.filter((r) => r.type === 'expense')) {
    const name = rule.description || rule.categoryOrSource;
    seenNames.add(name.toLowerCase());
    const multiplier =
      rule.frequency === 'daily' ? 30 : rule.frequency === 'weekly' ? 4.33 : rule.frequency === 'yearly' ? 1 / 12 : 1;
    const monthlyEquivalent = Math.round(Number(rule.amount) * multiplier);
    const nextDate = new Date(rule.nextRunDate);
    const daysUntilRenewal = Math.ceil((nextDate.getTime() - now.getTime()) / 86400000);

    subscriptions.push({
      _id: rule._id,
      name,
      category: rule.categoryOrSource,
      amount: rule.amount,
      frequency: rule.frequency,
      monthlyEquivalent,
      annualCost: monthlyEquivalent * 12,
      nextRunDate: rule.nextRunDate,
      daysUntilRenewal,
      active: rule.active,
      source: 'recurring-rule',
      potentiallyUnused: !rule.active,
    });
  }

  // 2. Auto-detect repeating merchant/subscription expenses from history
  const grouped = new Map();
  for (const exp of expenses) {
    const label = (exp.merchant || exp.description || '').trim();
    if (!label) continue;
    const lower = label.toLowerCase();
    const looksLikeSub = exp.isSubscription || SUBSCRIPTION_KEYWORDS.some((kw) => lower.includes(kw));
    if (!looksLikeSub && !seenNames.has(lower)) {
      const key = `${lower}::${Math.round(exp.amount)}`;
      const arr = grouped.get(key) || [];
      arr.push(exp);
      grouped.set(key, arr);
      continue;
    }
    if (looksLikeSub && !seenNames.has(lower)) {
      const key = `${lower}::${Math.round(exp.amount)}`;
      const arr = grouped.get(key) || [];
      arr.push(exp);
      grouped.set(key, arr);
    }
  }

  for (const [, list] of grouped.entries()) {
    const first = list[0];
    const label = (first.merchant || first.description || first.category).trim();
    if (seenNames.has(label.toLowerCase())) continue;
    const looksExplicit = first.isSubscription || SUBSCRIPTION_KEYWORDS.some((kw) => label.toLowerCase().includes(kw));
    if (!looksExplicit && list.length < 2) continue;

    seenNames.add(label.toLowerCase());
    const lastDate = new Date(first.date);
    const nextEst = new Date(lastDate);
    nextEst.setMonth(nextEst.getMonth() + 1);
    const daysUntilRenewal = Math.ceil((nextEst.getTime() - now.getTime()) / 86400000);
    const daysSinceLast = Math.floor((now.getTime() - lastDate.getTime()) / 86400000);

    subscriptions.push({
      _id: first._id,
      name: label,
      category: first.category,
      amount: first.amount,
      frequency: 'monthly',
      monthlyEquivalent: first.amount,
      annualCost: first.amount * 12,
      nextRunDate: nextEst.toISOString(),
      daysUntilRenewal,
      active: true,
      source: 'detected',
      potentiallyUnused: daysSinceLast > 45,
    });
  }

  const activeSubs = subscriptions.filter((s) => s.active);
  const monthlyTotal = activeSubs.reduce((s, x) => s + x.monthlyEquivalent, 0);
  const annualTotal = activeSubs.reduce((s, x) => s + x.annualCost, 0);
  const upcomingRenewals = activeSubs.filter((s) => s.daysUntilRenewal >= 0 && s.daysUntilRenewal <= 14);
  const unusedWarnings = subscriptions.filter((s) => s.potentiallyUnused);

  return {
    subscriptions,
    monthlyTotal,
    annualTotal,
    upcomingRenewals,
    unusedWarnings,
  };
}
