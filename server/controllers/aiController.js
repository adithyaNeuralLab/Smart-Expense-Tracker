import { predictExpenseCategory } from '../services/categorizerService.js';
import { computeAiFinancialAnalysis } from '../services/aiAnalyticsService.js';
import { answerFinancialQuestion } from '../services/chatbotService.js';
import { parseReceiptText } from '../services/receiptParserService.js';
import { parseAndAnalyzeStatement } from '../services/statementImportService.js';
import { analyzeSubscriptions } from '../services/subscriptionService.js';
import { buildFinancialCalendar } from '../services/calendarService.js';
import { getOrBuildGamificationStatus } from '../services/gamificationService.js';
import { parseBoundedInt } from '../middleware/validate.js';
import { repos } from '../storage/repository.js';

export async function getAiAnalysis(req, res) {
  try {
    const month = parseBoundedInt(req.query.month, 1, 12, null);
    const year = parseBoundedInt(req.query.year, 2000, 2100, null);
    const data = await computeAiFinancialAnalysis(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('AI analysis error:', err.message);
    res.status(500).json({ message: 'Failed to generate AI financial analysis' });
  }
}

export async function categorizeText(req, res) {
  try {
    const { description = '', merchant = '' } = req.body || {};
    const result = await predictExpenseCategory(req.userId, description, merchant);
    res.json(result);
  } catch (err) {
    console.error('Categorize error:', err.message);
    res.status(500).json({ message: 'Failed to categorize transaction' });
  }
}

export async function chatWithAssistant(req, res) {
  try {
    const { message } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Please enter a question' });
    }
    const result = await answerFinancialQuestion(req.userId, message, req.user?.currency || 'INR');
    res.json(result);
  } catch (err) {
    console.error('Chatbot error:', err.message);
    res.status(500).json({ message: 'Assistant could not process request' });
  }
}

export async function parseReceipt(req, res) {
  try {
    const { text } = req.body || {};
    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ message: 'Receipt OCR text is required' });
    }
    const parsed = await parseReceiptText(req.userId, text);
    res.json(parsed);
  } catch (err) {
    console.error('Receipt parse error:', err.message);
    res.status(500).json({ message: 'Failed to parse receipt text' });
  }
}

export async function previewStatementImport(req, res) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'Please upload a CSV, Excel XML, or PDF statement file' });
    }
    const result = await parseAndAnalyzeStatement(req.userId, req.file.buffer, req.file.originalname);
    res.json(result);
  } catch (err) {
    console.error('Statement preview error:', err.message);
    res.status(400).json({ message: err.message || 'Failed to parse bank statement' });
  }
}

export async function confirmStatementImport(req, res) {
  try {
    const items = Array.isArray(req.body?.transactions) ? req.body.transactions : [];
    if (items.length === 0 || items.length > 500) {
      return res.status(400).json({ message: 'Provide between 1 and 500 transactions to import' });
    }
    const expRows = [];
    const incRows = [];
    for (const item of items) {
      const amount = Number(item.amount);
      const date = new Date(item.date);
      if (!Number.isFinite(amount) || amount <= 0 || Number.isNaN(date.getTime())) continue;
      if (item.type === 'income') {
        incRows.push({
          userId: req.userId,
          amount,
          source: item.categoryOrSource || 'Other',
          date,
          description: String(item.description || '').slice(0, 500),
        });
      } else {
        expRows.push({
          userId: req.userId,
          amount,
          category: item.categoryOrSource || 'Other',
          paymentMethod: item.paymentMethod || 'Bank Transfer',
          merchant: String(item.merchant || '').slice(0, 120),
          date,
          description: String(item.description || '').slice(0, 500),
        });
      }
    }
    if (expRows.length > 0) await repos.expenses.insertMany(expRows);
    if (incRows.length > 0) await repos.income.insertMany(incRows);

    res.status(201).json({
      importedExpenses: expRows.length,
      importedIncomes: incRows.length,
    });
  } catch (err) {
    console.error('Statement confirm error:', err.message);
    res.status(500).json({ message: 'Failed to save imported transactions' });
  }
}

export async function getSubscriptions(req, res) {
  try {
    const data = await analyzeSubscriptions(req.userId);
    res.json(data);
  } catch (err) {
    console.error('Subscriptions error:', err.message);
    res.status(500).json({ message: 'Failed to analyze subscriptions' });
  }
}

export async function getCalendar(req, res) {
  try {
    const now = new Date();
    const month = parseBoundedInt(req.query.month, 1, 12, now.getMonth() + 1);
    const year = parseBoundedInt(req.query.year, 2000, 2100, now.getFullYear());
    const data = await buildFinancialCalendar(req.userId, month, year);
    res.json(data);
  } catch (err) {
    console.error('Calendar error:', err.message);
    res.status(500).json({ message: 'Failed to build financial calendar' });
  }
}

export async function getGamification(req, res) {
  try {
    const data = await getOrBuildGamificationStatus(req.userId);
    res.json(data);
  } catch (err) {
    console.error('Gamification error:', err.message);
    res.status(500).json({ message: 'Failed to load challenges and badges' });
  }
}

export async function completeChallengeDay(req, res) {
  try {
    const { challengeId } = req.params;
    const profile = await repos.gamification.findOne({ userId: req.userId });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const updatedChallenges = (profile.activeChallenges || []).map((c) => {
      if (c._id !== challengeId) return c;
      const nextDays = Math.min(c.targetDays, (c.completedDays || 0) + 1);
      return {
        ...c,
        completedDays: nextDays,
        status: nextDays >= c.targetDays ? 'completed' : 'active',
      };
    });

    await repos.gamification.updateOne(
      { userId: req.userId },
      { activeChallenges: updatedChallenges, points: Number(profile.points || 0) + 25 }
    );
    const status = await getOrBuildGamificationStatus(req.userId);
    res.json(status);
  } catch (err) {
    console.error('Challenge update error:', err.message);
    res.status(500).json({ message: 'Failed to update challenge' });
  }
}
