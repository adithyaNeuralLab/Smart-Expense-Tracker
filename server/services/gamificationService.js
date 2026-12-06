import { repos } from '../storage/repository.js';

export async function getOrBuildGamificationStatus(userId) {
  const [expenses, goals, budgets] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.goals.find({ userId }),
    repos.budgets.find({ userId }),
  ]);

  let profile = await repos.gamification.findOne({ userId });
  if (!profile) {
    profile = await repos.gamification.create({
      userId,
      points: 50,
      activeChallenges: [
        { _id: 'ch-nospend-5', title: '5-Day No Discretionary Spend', targetDays: 5, completedDays: 0, type: 'no-spend', status: 'active' },
        { _id: 'ch-save-weekly', title: 'Weekly Savings Streak (4 Weeks)', targetDays: 4, completedDays: 1, type: 'weekly-saving', status: 'active' },
      ],
    });
  }

  // Calculate consecutive no-spend days in the current month
  const now = new Date();
  const spendDays = new Set(
    expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .map((e) => new Date(e.date).getDate())
  );

  let noSpendDays = 0;
  for (let d = 1; d <= now.getDate(); d++) {
    if (!spendDays.has(d)) noSpendDays += 1;
  }

  const completedGoals = goals.filter((g) => g.completed).length;
  const badges = [
    { id: 'first-steps', title: 'Tracker Pioneer', description: 'Logged 5+ expenses', unlocked: expenses.length >= 5 },
    { id: 'budget-planner', title: 'Budget Architect', description: 'Configured 3+ monthly budgets', unlocked: budgets.length >= 3 },
    { id: 'goal-crusher', title: 'Goal Achiever', description: 'Completed at least 1 savings goal', unlocked: completedGoals >= 1 },
    { id: 'frugal-streak', title: 'Mindful Spender', description: '5+ no-spend days this month', unlocked: noSpendDays >= 5 },
  ];

  const earnedPoints =
    Number(profile.points || 0) +
    badges.filter((b) => b.unlocked).length * 100 +
    noSpendDays * 10;

  return {
    points: earnedPoints,
    noSpendDaysThisMonth: noSpendDays,
    badges,
    challenges: profile.activeChallenges || [],
  };
}
