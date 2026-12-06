import { repos } from '../storage/repository.js';
import {
  ACCOUNT_TYPES,
  DEBT_TYPES,
  INVESTMENT_TYPES,
  NET_WORTH_CATEGORIES,
  isValidId,
  parseNonNegativeNumber,
  parsePositiveNumber,
  parseBoundedInt,
  sanitizeString,
} from '../middleware/validate.js';
import { calculatePayoffProjection } from '../services/debtService.js';
import { computeNetWorthSummary } from '../services/netWorthService.js';

// --- Accounts & Transfers ---
export async function getAccounts(req, res) {
  const accounts = await repos.accounts.find({ userId: req.userId }, { sort: { createdAt: 1 } });
  res.json(accounts);
}

export async function createAccount(req, res) {
  const { name, type, balance, institution, lastFour } = req.body || {};
  const cleanName = sanitizeString(name, 80);
  if (!cleanName || !ACCOUNT_TYPES.includes(type)) {
    return res.status(400).json({ message: 'Valid account name and type are required' });
  }
  const numBalance = Number(balance ?? 0);
  if (!Number.isFinite(numBalance)) {
    return res.status(400).json({ message: 'Invalid balance' });
  }
  const created = await repos.accounts.create({
    userId: req.userId,
    name: cleanName,
    type,
    balance: Math.round(numBalance * 100) / 100,
    institution: sanitizeString(institution, 80),
    lastFour: sanitizeString(lastFour, 4),
  });
  res.status(201).json(created);
}

export async function deleteAccount(req, res) {
  const deleted = await repos.accounts.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Account not found' });
  res.json({ message: 'Account deleted' });
}

export async function transferBetweenAccounts(req, res) {
  const { fromAccountId, toAccountId, amount: rawAmt } = req.body || {};
  const amount = parsePositiveNumber(rawAmt);
  if (!amount || !isValidId(fromAccountId) || !isValidId(toAccountId) || fromAccountId === toAccountId) {
    return res.status(400).json({ message: 'Valid distinct source, destination accounts, and positive amount are required' });
  }
  const [from, to] = await Promise.all([
    repos.accounts.findOne({ _id: fromAccountId, userId: req.userId }),
    repos.accounts.findOne({ _id: toAccountId, userId: req.userId }),
  ]);
  if (!from || !to) return res.status(404).json({ message: 'Account not found' });

  await Promise.all([
    repos.accounts.updateOne({ _id: fromAccountId, userId: req.userId }, { balance: Math.round((from.balance - amount) * 100) / 100 }),
    repos.accounts.updateOne({ _id: toAccountId, userId: req.userId }, { balance: Math.round((to.balance + amount) * 100) / 100 }),
  ]);
  res.json({ message: 'Transfer completed' });
}

// --- Debts & EMIs ---
export async function getDebts(req, res) {
  const debts = await repos.debts.find({ userId: req.userId });
  res.json(debts.map((d) => ({ ...d, projection: calculatePayoffProjection(d) })));
}

export async function createDebt(req, res) {
  const { name, type, principal, remainingBalance, interestRate, emiAmount, minimumPayment, dueDay } = req.body || {};
  const cleanName = sanitizeString(name, 100);
  const p = parsePositiveNumber(principal);
  const rem = parseNonNegativeNumber(remainingBalance ?? principal);
  if (!cleanName || !DEBT_TYPES.includes(type) || !p || rem === null) {
    return res.status(400).json({ message: 'Valid debt name, type, and principal are required' });
  }
  const created = await repos.debts.create({
    userId: req.userId,
    name: cleanName,
    type,
    principal: p,
    remainingBalance: rem,
    interestRate: parseNonNegativeNumber(interestRate ?? 0, 100) ?? 0,
    emiAmount: parseNonNegativeNumber(emiAmount ?? 0) ?? 0,
    minimumPayment: parseNonNegativeNumber(minimumPayment ?? 0) ?? 0,
    dueDay: parseBoundedInt(dueDay, 1, 31, 5) ?? 5,
  });
  res.status(201).json({ ...created, projection: calculatePayoffProjection(created) });
}

export async function recordDebtPayment(req, res) {
  const amount = parsePositiveNumber(req.body?.amount);
  if (!amount) return res.status(400).json({ message: 'Valid positive payment amount required' });
  const existing = await repos.debts.findOne({ _id: req.params.id, userId: req.userId });
  if (!existing) return res.status(404).json({ message: 'Debt record not found' });

  const nextBalance = Math.max(0, Math.round((existing.remainingBalance - amount) * 100) / 100);
  const updated = await repos.debts.updateOne({ _id: req.params.id, userId: req.userId }, { remainingBalance: nextBalance });
  res.json({ ...updated, projection: calculatePayoffProjection(updated) });
}

export async function deleteDebt(req, res) {
  const deleted = await repos.debts.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Debt record not found' });
  res.json({ message: 'Debt deleted' });
}

// --- Net Worth & Investments ---
export async function getNetWorth(req, res) {
  const [items, summary] = await Promise.all([
    repos.netWorth.find({ userId: req.userId }),
    computeNetWorthSummary(req.userId),
  ]);
  res.json({ items, summary });
}

export async function createNetWorthItem(req, res) {
  const { name, kind, category, value, notes } = req.body || {};
  const cleanName = sanitizeString(name, 100);
  const numVal = parseNonNegativeNumber(value);
  if (!cleanName || (kind !== 'asset' && kind !== 'liability') || !NET_WORTH_CATEGORIES.includes(category) || numVal === null) {
    return res.status(400).json({ message: 'Valid asset/liability fields required' });
  }
  const created = await repos.netWorth.create({
    userId: req.userId,
    name: cleanName,
    kind,
    category,
    value: numVal,
    notes: sanitizeString(notes, 300),
  });
  res.status(201).json(created);
}

export async function deleteNetWorthItem(req, res) {
  const deleted = await repos.netWorth.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Item not found' });
  res.json({ message: 'Item deleted' });
}

export async function getInvestments(req, res) {
  const list = await repos.investments.find({ userId: req.userId });
  res.json(list);
}

export async function createInvestment(req, res) {
  const { name, assetType, investedAmount, currentValue, units, notes } = req.body || {};
  const cleanName = sanitizeString(name, 100);
  const inv = parsePositiveNumber(investedAmount);
  const curr = parseNonNegativeNumber(currentValue);
  if (!cleanName || !INVESTMENT_TYPES.includes(assetType) || !inv || curr === null) {
    return res.status(400).json({ message: 'Valid investment name, type, invested amount, and current value required' });
  }
  const created = await repos.investments.create({
    userId: req.userId,
    name: cleanName,
    assetType,
    investedAmount: inv,
    currentValue: curr,
    units: parseNonNegativeNumber(units ?? 1) ?? 1,
    notes: sanitizeString(notes, 300),
  });
  res.status(201).json(created);
}

export async function deleteInvestment(req, res) {
  const deleted = await repos.investments.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Investment not found' });
  res.json({ message: 'Investment deleted' });
}
