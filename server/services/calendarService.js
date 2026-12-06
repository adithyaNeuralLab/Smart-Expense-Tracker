import { repos } from '../storage/repository.js';

export async function buildFinancialCalendar(userId, month, year) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const [recurring, debts, goals] = await Promise.all([
    repos.recurring.find({ userId, active: true }),
    repos.debts.find({ userId }),
    repos.goals.find({ userId }),
  ]);

  const events = [];

  for (const rule of recurring) {
    const next = new Date(rule.nextRunDate);
    if (rule.frequency === 'monthly' || (next.getMonth() + 1 === month && next.getFullYear() === year)) {
      const day = Math.min(daysInMonth, next.getDate());
      events.push({
        id: `rec-${rule._id}`,
        day,
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        title: rule.description || rule.categoryOrSource,
        amount: rule.amount,
        kind: rule.type === 'income' ? 'income' : 'bill',
        frequency: rule.frequency,
      });
    }
  }

  for (const debt of debts) {
    if (Number(debt.remainingBalance) <= 0) continue;
    const day = Math.min(daysInMonth, Number(debt.dueDay || 5));
    events.push({
      id: `debt-${debt._id}`,
      day,
      date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      title: `${debt.name} EMI / Payment`,
      amount: debt.emiAmount || debt.minimumPayment || 0,
      kind: 'emi',
      frequency: 'monthly',
    });
  }

  for (const goal of goals) {
    if (!goal.targetDate || goal.completed) continue;
    const d = new Date(goal.targetDate);
    if (d.getMonth() + 1 === month && d.getFullYear() === year) {
      events.push({
        id: `goal-${goal._id}`,
        day: d.getDate(),
        date: d.toISOString().slice(0, 10),
        title: `Goal Target: ${goal.name}`,
        amount: Math.max(0, goal.targetAmount - (goal.currentAmount || 0)),
        kind: 'goal',
        frequency: 'milestone',
      });
    }
  }

  events.sort((a, b) => a.day - b.day);
  return { month, year, daysInMonth, events };
}
