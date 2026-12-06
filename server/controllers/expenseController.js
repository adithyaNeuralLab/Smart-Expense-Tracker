import { repos } from '../storage/repository.js';
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  escapeRegex,
  isValidId,
  parseBoundedInt,
  parseNonNegativeNumber,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';
import { parseExpenseCsvBuffer } from '../services/csvService.js';
import { predictExpenseCategory } from '../services/categorizerService.js';

const ALLOWED_SORT_FIELDS = new Set(['date', 'amount', 'category', 'paymentMethod', 'createdAt']);

export async function getExpenses(req, res) {
  try {
    const { category, paymentMethod, startDate, endDate, search, sortBy, sortOrder, limit } = req.query;
    const filter = { userId: req.userId };

    if (typeof category === 'string' && category !== 'All') {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Invalid expense category filter' });
      }
      filter.category = category;
    }

    if (typeof paymentMethod === 'string' && paymentMethod !== 'All') {
      if (!PAYMENT_METHODS.includes(paymentMethod)) {
        return res.status(400).json({ message: 'Invalid payment method filter' });
      }
      filter.paymentMethod = paymentMethod;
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
        { category: { $regex: safePattern, $options: 'i' } },
        { paymentMethod: { $regex: safePattern, $options: 'i' } },
      ];
    }

    const safeSortBy = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'date';
    const sort = { [safeSortBy]: sortOrder === 'asc' ? 1 : -1 };
    const safeLimit = parseBoundedInt(limit, 1, 1000, 1000);
    if (safeLimit === null) {
      return res.status(400).json({ message: 'Limit must be an integer between 1 and 1000' });
    }

    const expenses = await repos.expenses.find(filter, { sort, limit: safeLimit });
    res.json(expenses);
  } catch (err) {
    console.error('Get expenses error:', err.message);
    res.status(500).json({ message: 'Failed to fetch expenses' });
  }
}

export async function createExpense(req, res) {
  try {
    const {
      amount: rawAmount,
      category: rawCategory,
      date: rawDate,
      paymentMethod,
      description,
      merchant,
      taxAmount,
      accountId,
      receiptNote,
      isSubscription,
      tags,
    } = req.body || {};

    const amount = parsePositiveNumber(rawAmount);
    if (!amount) {
      return res.status(400).json({ message: 'Amount must be a valid positive number' });
    }
    let category = rawCategory;
    if (!category || category === 'Auto') {
      const predicted = await predictExpenseCategory(req.userId, description, merchant);
      category = predicted.category;
    }
    if (!EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please select a valid category' });
    }
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ message: 'Please select a valid payment method' });
    }
    const date = parseValidDate(rawDate);
    if (!date) {
      return res.status(400).json({ message: 'Please provide a valid date' });
    }

    const cleanTags = Array.isArray(tags)
      ? tags.map((t) => sanitizeString(t, 30)).filter(Boolean).slice(0, 5)
      : [];

    const expense = await repos.expenses.create({
      userId: req.userId,
      amount,
      category,
      date,
      paymentMethod,
      merchant: sanitizeString(merchant, 120),
      taxAmount: parseNonNegativeNumber(taxAmount ?? 0) ?? 0,
      accountId: sanitizeString(accountId, 40),
      receiptNote: sanitizeString(receiptNote, 1000),
      isSubscription: Boolean(isSubscription),
      description: sanitizeString(description, 500),
      tags: cleanTags,
    });
    res.status(201).json(expense);
  } catch (err) {
    console.error('Create expense error:', err.message);
    res.status(500).json({ message: 'Failed to create expense' });
  }
}

export async function updateExpense(req, res) {
  try {
    const { id } = req.params;
    const { amount: rawAmount, category, date: rawDate, paymentMethod, description, tags } = req.body || {};

    const existing = await repos.expenses.findOne({ _id: id, userId: req.userId });
    if (!existing) return res.status(404).json({ message: 'Expense not found' });

    const updates = {};
    if (rawAmount !== undefined) {
      const amount = parsePositiveNumber(rawAmount);
      if (!amount) return res.status(400).json({ message: 'Amount must be a valid positive number' });
      updates.amount = amount;
    }
    if (category !== undefined) {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Invalid category' });
      }
      updates.category = category;
    }
    if (rawDate !== undefined) {
      const date = parseValidDate(rawDate);
      if (!date) return res.status(400).json({ message: 'Invalid date' });
      updates.date = date;
    }
    if (paymentMethod !== undefined) {
      if (!PAYMENT_METHODS.includes(paymentMethod)) {
        return res.status(400).json({ message: 'Invalid payment method' });
      }
      updates.paymentMethod = paymentMethod;
    }
    if (description !== undefined) {
      updates.description = sanitizeString(description, 500);
    }
    if (req.body?.merchant !== undefined) {
      updates.merchant = sanitizeString(req.body.merchant, 120);
    }
    if (req.body?.taxAmount !== undefined) {
      const t = parseNonNegativeNumber(req.body.taxAmount);
      if (t !== null) updates.taxAmount = t;
    }
    if (typeof req.body?.isSubscription === 'boolean') {
      updates.isSubscription = req.body.isSubscription;
    }
    if (Array.isArray(tags)) {
      updates.tags = tags.map((t) => sanitizeString(t, 30)).filter(Boolean).slice(0, 5);
    }

    const updated = await repos.expenses.updateOne({ _id: id, userId: req.userId }, updates);
    res.json(updated);
  } catch (err) {
    console.error('Update expense error:', err.message);
    res.status(500).json({ message: 'Failed to update expense' });
  }
}

export async function deleteExpense(req, res) {
  try {
    const { id } = req.params;
    const result = await repos.expenses.deleteOne({ _id: id, userId: req.userId });
    if (!result) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Expense deleted successfully' });
  } catch (err) {
    console.error('Delete expense error:', err.message);
    res.status(500).json({ message: 'Failed to delete expense' });
  }
}

export async function bulkDeleteExpenses(req, res) {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
      return res.status(400).json({ message: 'Provide between 1 and 200 expense IDs' });
    }
    if (!ids.every(isValidId)) {
      return res.status(400).json({ message: 'One or more expense IDs are invalid' });
    }
    const result = await repos.expenses.deleteMany({ _id: { $in: ids }, userId: req.userId });
    res.json({ deletedCount: result?.deletedCount || 0 });
  } catch (err) {
    console.error('Bulk delete expenses error:', err.message);
    res.status(500).json({ message: 'Failed to delete selected expenses' });
  }
}

export async function importExpensesCsv(req, res) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'Please upload a valid CSV file' });
    }
    const { validRows, errors } = parseExpenseCsvBuffer(req.file.buffer);
    if (validRows.length === 0) {
      return res.status(400).json({
        message: 'No valid expense rows found in CSV',
        errors: errors.slice(0, 10),
      });
    }

    const inserted = await repos.expenses.insertMany(
      validRows.map((row) => ({ ...row, userId: req.userId }))
    );

    res.status(201).json({
      importedCount: inserted.length,
      skippedCount: errors.length,
      errors: errors.slice(0, 10),
    });
  } catch (err) {
    console.error('CSV import error:', err.message);
    res.status(400).json({ message: err.message || 'Failed to parse CSV file' });
  }
}
