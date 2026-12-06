import crypto from 'node:crypto';
import { repos } from '../storage/repository.js';
import { sanitizeObject } from '../middleware/security.js';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';

export async function createRestorePoint(userId, label = 'Manual Backup', source = 'manual') {
  const [expenses, income, budgets, recurring, goals, accounts, debts, netWorth, investments] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
    repos.budgets.find({ userId }),
    repos.recurring.find({ userId }),
    repos.goals.find({ userId }),
    repos.accounts.find({ userId }),
    repos.debts.find({ userId }),
    repos.netWorth.find({ userId }),
    repos.investments.find({ userId }),
  ]);

  const payload = { expenses, income, budgets, recurring, goals, accounts, debts, netWorth, investments };
  const checksum = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');

  return repos.backups.create({
    userId,
    label: sanitizeString(label, 100) || 'Backup',
    source,
    checksum,
    data: payload,
  });
}

export async function applyOfflineSyncOperations(userId, operations = []) {
  const applied = [];
  const conflicts = [];

  for (const op of operations.slice(0, 100)) {
    const clean = sanitizeObject(op);
    if (clean.entity === 'expense' && clean.action === 'create') {
      const amount = parsePositiveNumber(clean.payload?.amount);
      const date = parseValidDate(clean.payload?.date);
      if (!amount || !date) {
        conflicts.push({ clientId: clean.clientId, reason: 'Invalid amount or date' });
        continue;
      }
      const created = await repos.expenses.create({
        userId,
        amount,
        category: EXPENSE_CATEGORIES.includes(clean.payload?.category) ? clean.payload.category : 'Other',
        paymentMethod: PAYMENT_METHODS.includes(clean.payload?.paymentMethod) ? clean.payload.paymentMethod : 'UPI',
        date,
        merchant: sanitizeString(clean.payload?.merchant, 120),
        description: sanitizeString(clean.payload?.description, 500),
        clientUpdatedAt: clean.clientUpdatedAt ? new Date(clean.clientUpdatedAt) : new Date(),
      });
      applied.push({ clientId: clean.clientId, serverId: created._id, entity: 'expense' });
    } else if (clean.entity === 'income' && clean.action === 'create') {
      const amount = parsePositiveNumber(clean.payload?.amount);
      const date = parseValidDate(clean.payload?.date);
      if (!amount || !date) {
        conflicts.push({ clientId: clean.clientId, reason: 'Invalid amount or date' });
        continue;
      }
      const created = await repos.income.create({
        userId,
        amount,
        source: INCOME_SOURCES.includes(clean.payload?.source) ? clean.payload.source : 'Other',
        date,
        description: sanitizeString(clean.payload?.description, 500),
        clientUpdatedAt: clean.clientUpdatedAt ? new Date(clean.clientUpdatedAt) : new Date(),
      });
      applied.push({ clientId: clean.clientId, serverId: created._id, entity: 'income' });
    } else {
      conflicts.push({ clientId: clean.clientId, reason: 'Unsupported sync operation' });
    }
  }

  if (applied.length > 0) {
    await createRestorePoint(userId, `Auto-Sync (${applied.length} offline items)`, 'auto-sync');
  }

  return { appliedCount: applied.length, applied, conflicts };
}
