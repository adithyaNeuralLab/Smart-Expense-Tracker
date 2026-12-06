import { repos } from '../storage/repository.js';
import {
  parseNonNegativeNumber,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';

export async function getGoals(req, res) {
  try {
    const goals = await repos.goals.find({ userId: req.userId }, { sort: { completed: 1, createdAt: -1 } });
    res.json(goals);
  } catch (err) {
    console.error('Get goals error:', err.message);
    res.status(500).json({ message: 'Failed to fetch savings goals' });
  }
}

export async function createGoal(req, res) {
  try {
    const { name: rawName, targetAmount: rawTarget, currentAmount: rawCurrent, targetDate: rawDate, category, notes } = req.body || {};
    const name = sanitizeString(rawName, 100);
    if (!name) return res.status(400).json({ message: 'Goal name is required' });

    const targetAmount = parsePositiveNumber(rawTarget);
    if (!targetAmount) return res.status(400).json({ message: 'Target amount must be greater than zero' });

    const currentAmount = rawCurrent !== undefined ? parseNonNegativeNumber(rawCurrent) : 0;
    if (currentAmount === null) return res.status(400).json({ message: 'Invalid current amount' });

    let targetDate = null;
    if (rawDate) {
      targetDate = parseValidDate(rawDate);
      if (!targetDate) return res.status(400).json({ message: 'Invalid target date' });
    }

    const goal = await repos.goals.create({
      userId: req.userId,
      name,
      targetAmount,
      currentAmount,
      targetDate,
      category: sanitizeString(category || 'General', 50) || 'General',
      notes: sanitizeString(notes, 300),
      completed: currentAmount >= targetAmount,
    });
    res.status(201).json(goal);
  } catch (err) {
    console.error('Create goal error:', err.message);
    res.status(500).json({ message: 'Failed to create savings goal' });
  }
}

export async function updateGoal(req, res) {
  try {
    const { id } = req.params;
    const existing = await repos.goals.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ message: 'Savings goal not found' });

    const updates = {};
    if (req.body?.name !== undefined) {
      const name = sanitizeString(req.body.name, 100);
      if (!name) return res.status(400).json({ message: 'Goal name cannot be empty' });
      updates.name = name;
    }
    if (req.body?.targetAmount !== undefined) {
      const targetAmount = parsePositiveNumber(req.body.targetAmount);
      if (!targetAmount) return res.status(400).json({ message: 'Target amount must be positive' });
      updates.targetAmount = targetAmount;
    }
    if (req.body?.currentAmount !== undefined) {
      const currentAmount = parseNonNegativeNumber(req.body.currentAmount);
      if (currentAmount === null) return res.status(400).json({ message: 'Invalid current amount' });
      updates.currentAmount = currentAmount;
    }
    if (req.body?.targetDate !== undefined) {
      updates.targetDate = req.body.targetDate ? parseValidDate(req.body.targetDate) : null;
      if (req.body.targetDate && !updates.targetDate) {
        return res.status(400).json({ message: 'Invalid target date' });
      }
    }
    if (req.body?.category !== undefined) {
      updates.category = sanitizeString(req.body.category, 50) || 'General';
    }
    if (req.body?.notes !== undefined) {
      updates.notes = sanitizeString(req.body.notes, 300);
    }

    const nextTarget = updates.targetAmount ?? existing.targetAmount;
    const nextCurrent = updates.currentAmount ?? existing.currentAmount;
    updates.completed = nextCurrent >= nextTarget;

    const updated = await repos.goals.updateOne({ _id: id, userId: req.userId }, updates);
    res.json(updated);
  } catch (err) {
    console.error('Update goal error:', err.message);
    res.status(500).json({ message: 'Failed to update savings goal' });
  }
}

export async function contributeToGoal(req, res) {
  try {
    const { id } = req.params;
    const amount = parsePositiveNumber(req.body?.amount);
    if (!amount) {
      return res.status(400).json({ message: 'Contribution amount must be greater than zero' });
    }

    const existing = await repos.goals.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ message: 'Savings goal not found' });

    const nextAmount = Math.round((Number(existing.currentAmount || 0) + amount) * 100) / 100;
    const updated = await repos.goals.updateOne(
      { _id: id, userId: req.userId },
      {
        currentAmount: nextAmount,
        completed: nextAmount >= Number(existing.targetAmount),
      }
    );

    res.json(updated);
  } catch (err) {
    console.error('Contribute goal error:', err.message);
    res.status(500).json({ message: 'Failed to record contribution' });
  }
}

export async function deleteGoal(req, res) {
  try {
    const { id } = req.params;
    const deleted = await repos.goals.deleteOne({ _id: id, userId: req.userId });
    if (!deleted) return res.status(404).json({ message: 'Savings goal not found' });
    res.json({ message: 'Savings goal deleted successfully' });
  } catch (err) {
    console.error('Delete goal error:', err.message);
    res.status(500).json({ message: 'Failed to delete savings goal' });
  }
}
