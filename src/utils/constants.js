export const EXPENSE_CATEGORIES = [
  'Food', 'Transportation', 'Shopping', 'Bills', 'Education',
  'Entertainment', 'Healthcare', 'Rent', 'Travel', 'Other',
];

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'];

export const INCOME_SOURCES = ['Salary', 'Part-time', 'Freelance', 'Scholarship', 'Business', 'Other'];

export const ACCOUNT_TYPES = ['Cash', 'Bank', 'Savings', 'Credit Card', 'Digital Wallet'];

export const DEBT_TYPES = ['Home Loan', 'Car Loan', 'Personal Loan', 'Education Loan', 'Credit Card', 'Other'];

export const INVESTMENT_TYPES = ['Stocks', 'Mutual Funds', 'Fixed Deposit', 'Gold', 'Bonds', 'Other'];

export const NET_WORTH_CATEGORIES = ['Bank', 'Savings', 'Investments', 'Property', 'Cash', 'Loan', 'Credit Card', 'Other'];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
];

export const RECURRING_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export const CATEGORY_COLORS = {
  Food: '#10b981',
  Transportation: '#3b82f6',
  Shopping: '#f59e0b',
  Bills: '#ef4444',
  Education: '#8b5cf6',
  Entertainment: '#ec4899',
  Healthcare: '#14b8a6',
  Rent: '#f97316',
  Travel: '#06b6d4',
  Other: '#6b7280',
};

export const PAYMENT_COLORS = {
  UPI: '#10b981',
  Cash: '#f59e0b',
  'Credit Card': '#8b5cf6',
  'Debit Card': '#3b82f6',
  'Bank Transfer': '#06b6d4',
};

export function monthName(m) {
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m] || '';
}

export function currentMonth() {
  return new Date().getMonth() + 1;
}

export function currentYear() {
  return new Date().getFullYear();
}

export { formatCurrency, formatDate, formatCompactCurrency, getCurrencySymbol } from './formatters';
