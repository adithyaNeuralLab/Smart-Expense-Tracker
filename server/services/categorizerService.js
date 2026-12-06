import { repos } from '../storage/repository.js';
import { EXPENSE_CATEGORIES } from '../middleware/validate.js';

const KEYWORD_RULES = {
  Food: ['swiggy', 'zomato', 'grocery', 'groceries', 'restaurant', 'cafe', 'coffee', 'dinner', 'lunch', 'breakfast', 'pizza', 'burger', 'bakery', 'supermarket', 'food', 'blinkit', 'zepto', 'bigbasket', 'starbucks', 'mcdonald'],
  Transportation: ['uber', 'ola', 'rapido', 'fuel', 'petrol', 'diesel', 'metro', 'bus', 'cab', 'taxi', 'auto', 'parking', 'toll', 'commute', 'train', 'fastag'],
  Shopping: ['amazon', 'flipkart', 'myntra', 'ajio', 'mall', 'clothes', 'apparel', 'shoes', 'electronics', 'ikea', 'shopping', 'store', 'retail'],
  Bills: ['electricity', 'water', 'gas', 'internet', 'wifi', 'broadband', 'jio', 'airtel', 'vi', 'recharge', 'bill', 'utility', 'mobile', 'phone', 'dth'],
  Education: ['udemy', 'coursera', 'tuition', 'college', 'school', 'book', 'books', 'course', 'exam', 'fee', 'coaching', 'stationery'],
  Entertainment: ['netflix', 'spotify', 'prime', 'hotstar', 'disney', 'youtube', 'movie', 'cinema', 'pvr', 'inox', 'game', 'steam', 'concert', 'music'],
  Healthcare: ['pharmacy', 'medicine', 'apollo', 'medplus', 'pharmeasy', 'doctor', 'hospital', 'clinic', 'dental', 'health', 'checkup', 'lab'],
  Rent: ['rent', 'lease', 'landlord', 'maintenance', 'society', 'pg', 'hostel', 'apartment'],
  Travel: ['flight', 'airline', 'indigo', 'airindia', 'hotel', 'airbnb', 'makemytrip', 'goibibo', 'irctc', 'booking', 'vacation', 'trip', 'resort'],
};

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export async function predictExpenseCategory(userId, description = '', merchant = '') {
  const combined = `${merchant} ${description}`.trim();
  const tokens = tokenize(combined);
  if (tokens.length === 0) {
    return { category: 'Other', confidence: 0.2, source: 'default' };
  }

  // 1. Score built-in merchant & keyword dictionary
  const scores = new Map(EXPENSE_CATEGORIES.map((c) => [c, 0]));
  for (const [cat, keywords] of Object.entries(KEYWORD_RULES)) {
    for (const kw of keywords) {
      if (combined.toLowerCase().includes(kw)) {
        scores.set(cat, (scores.get(cat) || 0) + 3);
      }
    }
  }

  // 2. Train lightweight Multinomial Naive Bayes from user's historical transactions
  if (userId) {
    const history = await repos.expenses.find({ userId }, { limit: 300 });
    const tokenCounts = new Map();
    const catDocCounts = new Map();

    for (const item of history) {
      const cat = item.category;
      catDocCounts.set(cat, (catDocCounts.get(cat) || 0) + 1);
      const histTokens = tokenize(`${item.merchant || ''} ${item.description || ''}`);
      for (const tok of histTokens) {
        const key = `${cat}::${tok}`;
        tokenCounts.set(key, (tokenCounts.get(key) || 0) + 1);
      }
    }

    for (const cat of EXPENSE_CATEGORIES) {
      const catDocs = catDocCounts.get(cat) || 0;
      if (catDocs === 0) continue;
      let mlScore = Math.log(catDocs + 1) * 0.4;
      for (const tok of tokens) {
        const hits = tokenCounts.get(`${cat}::${tok}`) || 0;
        if (hits > 0) mlScore += Math.min(3, hits * 1.2);
      }
      scores.set(cat, (scores.get(cat) || 0) + mlScore);
    }
  }

  let bestCat = 'Other';
  let bestScore = 0;
  let totalScore = 0;
  for (const [cat, val] of scores.entries()) {
    totalScore += val;
    if (val > bestScore) {
      bestScore = val;
      bestCat = cat;
    }
  }

  if (bestScore <= 0.5) {
    return { category: 'Other', confidence: 0.25, source: 'fallback' };
  }

  const confidence = Math.min(0.98, Math.max(0.4, bestScore / Math.max(bestScore + 1.5, totalScore)));
  return {
    category: bestCat,
    confidence: Math.round(confidence * 100) / 100,
    source: 'ml-hybrid',
  };
}
