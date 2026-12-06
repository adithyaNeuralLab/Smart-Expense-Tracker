import { parseBoundedInt, parseValidDate } from '../middleware/validate.js';
import {
  computeBudgetComparison,
  computeCategories,
  computeMonthly,
  computePaymentMethods,
  computeSummary,
  computeTrends,
} from '../services/analyticsService.js';
import { generateInsights } from '../services/insightsService.js';

export async function getSummary(req, res) {
  try {
    const month = parseBoundedInt(req.query.month, 1, 12, null);
    const year = parseBoundedInt(req.query.year, 2000, 2100, null);
    if (req.query.month && month === null) return res.status(400).json({ message: 'Invalid month' });
    if (req.query.year && year === null) return res.status(400).json({ message: 'Invalid year' });

    const data = await computeSummary(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('Summary error:', err.message);
    res.status(500).json({ message: 'Failed to compute summary' });
  }
}

export async function getCategories(req, res) {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? parseValidDate(startDate) : null;
    const end = endDate ? parseValidDate(endDate) : null;
    if (startDate && !start) return res.status(400).json({ message: 'Invalid startDate' });
    if (endDate && !end) return res.status(400).json({ message: 'Invalid endDate' });

    const data = await computeCategories(req.userId, start, end);
    res.json(data);
  } catch (err) {
    console.error('Categories error:', err.message);
    res.status(500).json({ message: 'Failed to compute category breakdown' });
  }
}

export async function getPaymentMethods(req, res) {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? parseValidDate(startDate) : null;
    const end = endDate ? parseValidDate(endDate) : null;
    if (startDate && !start) return res.status(400).json({ message: 'Invalid startDate' });
    if (endDate && !end) return res.status(400).json({ message: 'Invalid endDate' });

    const data = await computePaymentMethods(req.userId, start, end);
    res.json(data);
  } catch (err) {
    console.error('Payment methods error:', err.message);
    res.status(500).json({ message: 'Failed to compute payment breakdown' });
  }
}

export async function getMonthly(req, res) {
  try {
    const data = await computeMonthly(req.userId);
    res.json(data);
  } catch (err) {
    console.error('Monthly error:', err.message);
    res.status(500).json({ message: 'Failed to compute monthly comparison' });
  }
}

export async function getTrends(req, res) {
  try {
    const month = parseBoundedInt(req.query.month, 1, 12, null);
    const year = parseBoundedInt(req.query.year, 2000, 2100, null);
    if (req.query.month && month === null) return res.status(400).json({ message: 'Invalid month' });
    if (req.query.year && year === null) return res.status(400).json({ message: 'Invalid year' });

    const data = await computeTrends(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('Trends error:', err.message);
    res.status(500).json({ message: 'Failed to compute daily trends' });
  }
}

export async function getBudgetComparison(req, res) {
  try {
    const month = parseBoundedInt(req.query.month, 1, 12, null);
    const year = parseBoundedInt(req.query.year, 2000, 2100, null);
    if (req.query.month && month === null) return res.status(400).json({ message: 'Invalid month' });
    if (req.query.year && year === null) return res.status(400).json({ message: 'Invalid year' });

    const data = await computeBudgetComparison(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('Budget comparison error:', err.message);
    res.status(500).json({ message: 'Failed to compute budget comparison' });
  }
}

export async function getInsights(req, res) {
  try {
    const month = parseBoundedInt(req.query.month, 1, 12, null);
    const year = parseBoundedInt(req.query.year, 2000, 2100, null);
    if (req.query.month && month === null) return res.status(400).json({ message: 'Invalid month' });
    if (req.query.year && year === null) return res.status(400).json({ message: 'Invalid year' });

    const data = await generateInsights(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('Insights error:', err.message);
    res.status(500).json({ message: 'Failed to generate insights' });
  }
}
