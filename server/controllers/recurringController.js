import { repos } from '../storage/repository.js';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  RECURRING_FREQUENCIES,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';
import { processDueRecurringForUser } from '../services/recurringService.js';

export async function getRecurring(req, res) {
  try {
    const items = await repos.recurring.find({ userId: req.userId }, { sort: { nextRunDate: 1 } });
    res.json(items);
  } catch (err) {
    console.error('Get recurring error:', err.message);
    res.status(500).json({ message: 'Failed to fetch recurring transactions' });
  }
}

export async function createRecurring(req, res) {
  try {
    const { type, amount: rawAmount, categoryOrSource, paymentMethod, description, frequency, nextRunDate: rawDate } = req.body || {};

    if (type !== 'expense' && type !== 'income') {
      return res.status(400).json({ message: 'Type must be expense or income' });
    }
    const amount = parsePositiveNumber(rawAmount);
    if (!amount) {
      return res.status(400).json({ message: 'Amount must be greater than zero' });
    }
    const validCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_SOURCES;
    if (!validCategories.includes(categoryOrSource)) {
      return res.status(400).json({ message: 'Invalid category or source' });
    }
    if (type === 'expense' && !PAYMENT_METHODS.includes(paymentMethod || 'UPI')) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }
    if (!RECURRING_FREQUENCIES.includes(frequency)) {
      return res.status(400).json({ message: 'Invalid frequency' });
    }
    const nextRunDate = parseValidDate(rawDate);
    if (!nextRunDate) {
      return res.status(400).json({ message: 'Valid next run date is required' });
    }

    const item = await repos.recurring.create({
      userId: req.userId,
      type,
      amount,
      categoryOrSource,
      paymentMethod: type === 'expense' ? (paymentMethod || 'UPI') : 'Bank Transfer',
      description: sanitizeString(description, 500),
      frequency,
      nextRunDate,
      active: true,
    });
    res.status(201).json(item);
  } catch (err) {
    console.error('Create recurring error:', err.message);
    res.status(500).json({ message: 'Failed to create recurring rule' });
  }
}

export async function updateRecurring(req, res) {
  try {
    const { id } = req.params;
    const existing = await repos.recurring.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ message: 'Recurring rule not found' });

    const updates = {};
    if (req.body?.amount !== undefined) {
      const amount = parsePositiveNumber(req.body.amount);
      if (!amount) return res.status(400).json({ message: 'Amount must be greater than zero' });
      updates.amount = amount;
    }
    if (req.body?.frequency !== undefined) {
      if (!RECURRING_FREQUENCIES.includes(req.body.frequency)) {
        return res.status(400).json({ message: 'Invalid frequency' });
      }
      updates.frequency = req.body.frequency;
    }
    if (req.body?.nextRunDate !== undefined) {
      const d = parseValidDate(req.body.nextRunDate);
      if (!d) return res.status(400).json({ message: 'Invalid next run date' });
      updates.nextRunDate = d;
    }
    if (req.body?.description !== undefined) {
      updates.description = sanitizeString(req.body.description, 500);
    }
    if (typeof req.body?.active === 'boolean') {
      updates.active = req.body.active;
    }

    const updated = await repos.recurring.updateOne({ _id: id, userId: req.userId }, updates);
    res.json(updated);
  } catch (err) {
    console.error('Update recurring error:', err.message);
    res.status(500).json({ message: 'Failed to update recurring rule' });
  }
}

export async function deleteRecurring(req, res) {
  try {
    const { id } = req.params;
    const deleted = await repos.recurring.deleteOne({ _id: id, userId: req.userId });
    if (!deleted) return res.status(404).json({ message: 'Recurring rule not found' });
    res.json({ message: 'Recurring rule deleted successfully' });
  } catch (err) {
    console.error('Delete recurring error:', err.message);
    res.status(500).json({ message: 'Failed to delete recurring rule' });
  }
}

export async function processDueRecurring(req, res) {
  try {
    const result = await processDueRecurringForUser(req.userId);
    res.json(result);
  } catch (err) {
    console.error('Process recurring error:', err.message);
    res.status(500).json({ message: 'Failed to process recurring transactions' });
  }
}
