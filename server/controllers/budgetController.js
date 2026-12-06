import { repos } from '../storage/repository.js';
import {
  EXPENSE_CATEGORIES,
  parseBoundedInt,
  parsePositiveNumber,
} from '../middleware/validate.js';

export async function getBudgets(req, res) {
  try {
    const { month, year } = req.query;
    const filter = { userId: req.userId };

    if (month !== undefined) {
      const m = parseBoundedInt(month, 1, 12);
      if (m === null) return res.status(400).json({ message: 'Month must be between 1 and 12' });
      filter.month = m;
    }
    if (year !== undefined) {
      const y = parseBoundedInt(year, 2000, 2100);
      if (y === null) return res.status(400).json({ message: 'Year must be between 2000 and 2100' });
      filter.year = y;
    }

    const budgets = await repos.budgets.find(filter, { sort: { category: 1 } });
    res.json(budgets);
  } catch (err) {
    console.error('Get budgets error:', err.message);
    res.status(500).json({ message: 'Failed to fetch budgets' });
  }
}

export async function createBudget(req, res) {
  try {
    const { category, amount: rawAmount, month: rawMonth, year: rawYear } = req.body || {};

    if (!EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please select a valid category' });
    }
    const amount = parsePositiveNumber(rawAmount);
    if (!amount) {
      return res.status(400).json({ message: 'Budget amount must be greater than zero' });
    }
    const month = parseBoundedInt(rawMonth, 1, 12);
    const year = parseBoundedInt(rawYear, 2000, 2100);
    if (month === null || year === null) {
      return res.status(400).json({ message: 'Valid month (1-12) and year (2000-2100) are required' });
    }

    const existing = await repos.budgets.findOne({ userId: req.userId, category, month, year });
    if (existing) {
      const updated = await repos.budgets.updateOne({ _id: existing._id, userId: req.userId }, { amount });
      return res.json(updated);
    }

    const budget = await repos.budgets.create({
      userId: req.userId,
      category,
      amount,
      month,
      year,
    });
    res.status(201).json(budget);
  } catch (err) {
    console.error('Create budget error:', err.message);
    res.status(500).json({ message: 'Failed to create budget' });
  }
}

export async function updateBudget(req, res) {
  try {
    const { id } = req.params;
    const amount = parsePositiveNumber(req.body?.amount);
    if (!amount) {
      return res.status(400).json({ message: 'Budget amount must be greater than zero' });
    }
    const budget = await repos.budgets.updateOne({ _id: id, userId: req.userId }, { amount });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (err) {
    console.error('Update budget error:', err.message);
    res.status(500).json({ message: 'Failed to update budget' });
  }
}

export async function deleteBudget(req, res) {
  try {
    const { id } = req.params;
    const result = await repos.budgets.deleteOne({ _id: id, userId: req.userId });
    if (!result) return res.status(404).json({ message: 'Budget not found' });
    res.json({ message: 'Budget deleted successfully' });
  } catch (err) {
    console.error('Delete budget error:', err.message);
    res.status(500).json({ message: 'Failed to delete budget' });
  }
}

export async function copyPreviousMonthBudgets(req, res) {
  try {
    const month = parseBoundedInt(req.body?.month, 1, 12);
    const year = parseBoundedInt(req.body?.year, 2000, 2100);
    if (month === null || year === null) {
      return res.status(400).json({ message: 'Valid target month and year are required' });
    }

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;

    const prevBudgets = await repos.budgets.find({ userId: req.userId, month: prevMonth, year: prevYear });
    if (prevBudgets.length === 0) {
      return res.status(404).json({ message: 'No budgets found for the previous month' });
    }

    let copiedCount = 0;
    for (const prev of prevBudgets) {
      const existing = await repos.budgets.findOne({
        userId: req.userId,
        category: prev.category,
        month,
        year,
      });
      if (!existing) {
        await repos.budgets.create({
          userId: req.userId,
          category: prev.category,
          amount: prev.amount,
          month,
          year,
        });
        copiedCount += 1;
      }
    }

    res.json({ copiedCount, message: `Copied ${copiedCount} budget(s) from ${prevMonth}/${prevYear}` });
  } catch (err) {
    console.error('Copy budgets error:', err.message);
    res.status(500).json({ message: 'Failed to copy previous month budgets' });
  }
}
