import { repos } from '../storage/repository.js';

export function advanceDateByFrequency(dateInput, frequency) {
  const next = new Date(dateInput);
  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      next.setMonth(next.getMonth() + 1);
  }
  return next;
}

export async function processDueRecurringForUser(userId) {
  const now = new Date();
  const rules = await repos.recurring.find({ userId, active: true });
  const createdExpenses = [];
  const createdIncomes = [];

  for (const rule of rules) {
    let nextDate = new Date(rule.nextRunDate);
    let iterations = 0;

    // Guard against infinite catch-up loops (cap at 24 cycles per call)
    while (nextDate <= now && iterations < 24) {
      if (rule.type === 'expense') {
        const exp = await repos.expenses.create({
          userId,
          amount: rule.amount,
          category: rule.categoryOrSource,
          date: nextDate,
          paymentMethod: rule.paymentMethod || 'UPI',
          description: rule.description ? `${rule.description} (Recurring)` : 'Recurring expense',
          recurringId: rule._id,
        });
        createdExpenses.push(exp);
      } else {
        const inc = await repos.income.create({
          userId,
          amount: rule.amount,
          source: rule.categoryOrSource,
          date: nextDate,
          description: rule.description ? `${rule.description} (Recurring)` : 'Recurring income',
          recurringId: rule._id,
        });
        createdIncomes.push(inc);
      }

      nextDate = advanceDateByFrequency(nextDate, rule.frequency);
      iterations += 1;
    }

    if (iterations > 0) {
      await repos.recurring.updateOne(
        { _id: rule._id, userId },
        { nextRunDate: nextDate, lastProcessedAt: now }
      );
    }
  }

  return {
    processedCount: createdExpenses.length + createdIncomes.length,
    createdExpenses: createdExpenses.length,
    createdIncomes: createdIncomes.length,
  };
}
