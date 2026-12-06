import { repos } from '../storage/repository.js';
import {
  INCOME_SOURCES,
  escapeRegex,
  isValidId,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';

const ALLOWED_SORT_FIELDS = new Set(['date', 'amount', 'source', 'createdAt']);

export async function getIncomes(req, res) {
  try {
    const { source, startDate, endDate, search, sortBy, sortOrder } = req.query;
    const filter = { userId: req.userId };

    if (typeof source === 'string' && source !== 'All') {
      if (!INCOME_SOURCES.includes(source)) {
        return res.status(400).json({ message: 'Invalid income source filter' });
      }
      filter.source = source;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const s = parseValidDate(startDate);
        if (!s) return res.status(400).json({ message: 'Invalid startDate' });
        filter.date.$gte = s;
      }
      if (endDate) {
        const e = parseValidDate(endDate);
        if (!e) return res.status(400).json({ message: 'Invalid endDate' });
        e.setHours(23, 59, 59, 999);
        filter.date.$lte = e;
      }
    }

    if (typeof search === 'string' && search.trim()) {
      const safePattern = escapeRegex(search);
      filter.$or = [
        { description: { $regex: safePattern, $options: 'i' } },
        { source: { $regex: safePattern, $options: 'i' } },
      ];
    }

    const safeSortBy = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'date';
    const sort = { [safeSortBy]: sortOrder === 'asc' ? 1 : -1 };

    const incomes = await repos.income.find(filter, { sort });
    res.json(incomes);
  } catch (err) {
    console.error('Get incomes error:', err.message);
    res.status(500).json({ message: 'Failed to fetch income records' });
  }
}

export async function createIncome(req, res) {
  try {
    const { amount: rawAmount, source, date: rawDate, description } = req.body || {};

    const amount = parsePositiveNumber(rawAmount);
    if (!amount) {
      return res.status(400).json({ message: 'Amount must be a valid positive number' });
    }
    if (!INCOME_SOURCES.includes(source)) {
      return res.status(400).json({ message: 'Please select a valid income source' });
    }
    const date = parseValidDate(rawDate);
    if (!date) {
      return res.status(400).json({ message: 'Please provide a valid date' });
    }

    const income = await repos.income.create({
      userId: req.userId,
      amount,
      source,
      date,
      description: sanitizeString(description, 500),
    });
    res.status(201).json(income);
  } catch (err) {
    console.error('Create income error:', err.message);
    res.status(500).json({ message: 'Failed to create income record' });
  }
}

export async function updateIncome(req, res) {
  try {
    const { id } = req.params;
    const { amount: rawAmount, source, date: rawDate, description } = req.body || {};

    const existing = await repos.income.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ message: 'Income record not found' });

    const updates = {};
    if (rawAmount !== undefined) {
      const amount = parsePositiveNumber(rawAmount);
      if (!amount) return res.status(400).json({ message: 'Amount must be a valid positive number' });
      updates.amount = amount;
    }
    if (source !== undefined) {
      if (!INCOME_SOURCES.includes(source)) {
        return res.status(400).json({ message: 'Invalid income source' });
      }
      updates.source = source;
    }
    if (rawDate !== undefined) {
      const date = parseValidDate(rawDate);
      if (!date) return res.status(400).json({ message: 'Invalid date' });
      updates.date = date;
    }
    if (description !== undefined) {
      updates.description = sanitizeString(description, 500);
    }

    const updated = await repos.income.updateOne({ _id: id, userId: req.userId }, updates);
    res.json(updated);
  } catch (err) {
    console.error('Update income error:', err.message);
    res.status(500).json({ message: 'Failed to update income record' });
  }
}

export async function deleteIncome(req, res) {
  try {
    const { id } = req.params;
    const result = await repos.income.deleteOne({ _id: id, userId: req.userId });
    if (!result) return res.status(404).json({ message: 'Income record not found' });
    res.json({ message: 'Income record deleted successfully' });
  } catch (err) {
    console.error('Delete income error:', err.message);
    res.status(500).json({ message: 'Failed to delete income record' });
  }
}

export async function bulkDeleteIncomes(req, res) {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
      return res.status(400).json({ message: 'Provide between 1 and 200 income IDs' });
    }
    if (!ids.every(isValidId)) {
      return res.status(400).json({ message: 'One or more income IDs are invalid' });
    }
    const result = await repos.income.deleteMany({ _id: { $in: ids }, userId: req.userId });
    res.json({ deletedCount: result?.deletedCount || 0 });
  } catch (err) {
    console.error('Bulk delete income error:', err.message);
    res.status(500).json({ message: 'Failed to delete selected income records' });
  }
}
