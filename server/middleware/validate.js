export const EXPENSE_CATEGORIES = [
  'Food', 'Transportation', 'Shopping', 'Bills', 'Education',
  'Entertainment', 'Healthcare', 'Rent', 'Travel', 'Other',
];

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'];

export const INCOME_SOURCES = ['Salary', 'Part-time', 'Freelance', 'Scholarship', 'Business', 'Other'];

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

export const THEMES = ['system', 'light', 'dark'];

export const RECURRING_FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly'];

export const ACCOUNT_TYPES = ['Cash', 'Bank', 'Savings', 'Credit Card', 'Digital Wallet'];

export const DEBT_TYPES = ['Home Loan', 'Car Loan', 'Personal Loan', 'Education Loan', 'Credit Card', 'Other'];

export const INVESTMENT_TYPES = ['Stocks', 'Mutual Funds', 'Fixed Deposit', 'Gold', 'Bonds', 'Other'];

export const NET_WORTH_CATEGORIES = ['Bank', 'Savings', 'Investments', 'Property', 'Cash', 'Loan', 'Credit Card', 'Other'];

export function isValidId(id) {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
}

export function requireValidId(paramName = 'id') {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!isValidId(id)) {
      return res.status(400).json({ message: `Invalid ${paramName} format` });
    }
    next();
  };
}

export function sanitizeString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function escapeRegex(value, maxLen = 100) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parsePositiveNumber(value, max = 1_000_000_000) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > max) return null;
  return Math.round(num * 100) / 100;
}

export function parseNonNegativeNumber(value, max = 1_000_000_000) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > max) return null;
  return Math.round(num * 100) / 100;
}

export function parseValidDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  if (year < 1970 || year > 2100) return null;
  return d;
}

export function parseBoundedInt(value, min, max, fallback = null) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}
