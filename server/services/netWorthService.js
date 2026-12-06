import { repos } from '../storage/repository.js';

export async function computeNetWorthSummary(userId) {
  const [accounts, items, investments, debts, goals] = await Promise.all([
    repos.accounts.find({ userId }),
    repos.netWorth.find({ userId }),
    repos.investments.find({ userId }),
    repos.debts.find({ userId }),
    repos.goals.find({ userId }),
  ]);

  const accountAssets = accounts
    .filter((a) => a.type !== 'Credit Card' && Number(a.balance || 0) >= 0)
    .reduce((s, a) => s + Number(a.balance || 0), 0);
  const creditCardLiabilities = accounts
    .filter((a) => a.type === 'Credit Card' || Number(a.balance || 0) < 0)
    .reduce((s, a) => s + Math.abs(Number(a.balance || 0)), 0);

  const manualAssets = items
    .filter((i) => i.kind === 'asset')
    .reduce((s, i) => s + Number(i.value || 0), 0);
  const manualLiabilities = items
    .filter((i) => i.kind === 'liability')
    .reduce((s, i) => s + Number(i.value || 0), 0);

  const totalInvested = investments.reduce((s, inv) => s + Number(inv.investedAmount || 0), 0);
  const totalInvestmentValue = investments.reduce((s, inv) => s + Number(inv.currentValue || 0), 0);
  const totalGoalSavings = goals.reduce((s, g) => s + Number(g.currentAmount || 0), 0);
  const totalDebtBalance = debts.reduce((s, d) => s + Number(d.remainingBalance || 0), 0);

  const totalAssets = Math.round(accountAssets + manualAssets + totalInvestmentValue + totalGoalSavings);
  const totalLiabilities = Math.round(creditCardLiabilities + manualLiabilities + totalDebtBalance);
  const netWorth = totalAssets - totalLiabilities;

  const allocationMap = new Map();
  for (const inv of investments) {
    allocationMap.set(inv.assetType, (allocationMap.get(inv.assetType) || 0) + Number(inv.currentValue || 0));
  }

  return {
    totalAssets,
    totalLiabilities,
    netWorth,
    breakdown: {
      accounts: Math.round(accountAssets),
      investments: Math.round(totalInvestmentValue),
      goals: Math.round(totalGoalSavings),
      manualAssets: Math.round(manualAssets),
      debts: Math.round(totalDebtBalance),
      creditCards: Math.round(creditCardLiabilities),
      manualLiabilities: Math.round(manualLiabilities),
    },
    portfolio: {
      invested: Math.round(totalInvested),
      currentValue: Math.round(totalInvestmentValue),
      gain: Math.round(totalInvestmentValue - totalInvested),
      roiPct: totalInvested > 0 ? Math.round(((totalInvestmentValue - totalInvested) / totalInvested) * 1000) / 10 : 0,
      allocation: Array.from(allocationMap.entries()).map(([assetType, value]) => ({ assetType, value })),
    },
  };
}
