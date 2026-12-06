import crypto from 'node:crypto';
import { repos } from '../storage/repository.js';
import { parseNonNegativeNumber, parsePositiveNumber, sanitizeString } from '../middleware/validate.js';
import { applyOfflineSyncOperations, createRestorePoint } from '../services/syncService.js';

function computeGroupBalances(group) {
  const memberNames = (group.members || []).map((m) => m.name);
  const balances = Object.fromEntries(memberNames.map((n) => [n, 0]));

  for (const exp of group.expenses || []) {
    if (exp.settled) continue;
    const splitList = exp.splitAmong?.length ? exp.splitAmong : memberNames;
    if (splitList.length === 0) continue;
    const share = Number(exp.amount) / splitList.length;
    balances[exp.paidBy] = (balances[exp.paidBy] || 0) + Number(exp.amount);
    for (const participant of splitList) {
      balances[participant] = (balances[participant] || 0) - share;
    }
  }

  return Object.entries(balances).map(([name, net]) => ({
    name,
    net: Math.round(net * 100) / 100,
  }));
}

export async function getSharedGroups(req, res) {
  const groups = await repos.sharedGroups.find({ userId: req.userId });
  res.json(groups.map((g) => ({ ...g, balances: computeGroupBalances(g) })));
}

export async function createSharedGroup(req, res) {
  const { name, sharedBudget, members } = req.body || {};
  const cleanName = sanitizeString(name, 100);
  if (!cleanName) return res.status(400).json({ message: 'Group name is required' });

  const cleanMembers = Array.isArray(members) && members.length > 0
    ? members.slice(0, 15).map((m, idx) => ({
        name: sanitizeString(m.name || `Member ${idx + 1}`, 80),
        email: sanitizeString(m.email || '', 254).toLowerCase(),
        role: ['owner', 'editor', 'member', 'viewer'].includes(m.role) ? m.role : 'member',
      }))
    : [{ name: req.user.name, email: req.user.email, role: 'owner' }];

  const created = await repos.sharedGroups.create({
    userId: req.userId,
    name: cleanName,
    sharedBudget: parseNonNegativeNumber(sharedBudget ?? 0) ?? 0,
    members: cleanMembers,
    expenses: [],
  });
  res.status(201).json({ ...created, balances: computeGroupBalances(created) });
}

export async function addSharedExpense(req, res) {
  const { id } = req.params;
  const { description, amount: rawAmt, paidBy, splitAmong } = req.body || {};
  const amount = parsePositiveNumber(rawAmt);
  const cleanDesc = sanitizeString(description, 200);
  if (!amount || !cleanDesc || !paidBy) {
    return res.status(400).json({ message: 'Description, payer, and positive amount required' });
  }

  const group = await repos.sharedGroups.findOne({ _id: id, userId: req.userId });
  if (!group) return res.status(404).json({ message: 'Group not found' });

  const newExp = {
    _id: crypto.randomBytes(8).toString('hex'),
    description: cleanDesc,
    amount,
    paidBy: sanitizeString(paidBy, 80),
    splitAmong: Array.isArray(splitAmong) && splitAmong.length > 0 ? splitAmong : group.members.map((m) => m.name),
    date: new Date().toISOString(),
    settled: false,
  };

  const updated = await repos.sharedGroups.updateOne(
    { _id: id, userId: req.userId },
    { expenses: [...(group.expenses || []), newExp] }
  );
  res.status(201).json({ ...updated, balances: computeGroupBalances(updated) });
}

export async function settleSharedExpense(req, res) {
  const { id, expenseId } = req.params;
  const group = await repos.sharedGroups.findOne({ _id: id, userId: req.userId });
  if (!group) return res.status(404).json({ message: 'Group not found' });

  const nextExpenses = (group.expenses || []).map((e) =>
    e._id === expenseId ? { ...e, settled: true } : e
  );
  const updated = await repos.sharedGroups.updateOne({ _id: id, userId: req.userId }, { expenses: nextExpenses });
  res.json({ ...updated, balances: computeGroupBalances(updated) });
}

export async function deleteSharedGroup(req, res) {
  const deleted = await repos.sharedGroups.deleteOne({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Group not found' });
  res.json({ message: 'Group deleted' });
}

// --- Notifications & Sync/Backups ---
export async function getNotifications(req, res) {
  const [alerts, expenses, budgets] = await Promise.all([
    repos.notifications.find({ userId: req.userId }, { sort: { createdAt: -1 }, limit: 30 }),
    repos.expenses.find({ userId: req.userId }),
    repos.budgets.find({ userId: req.userId }),
  ]);

  const now = new Date();
  const monthBudgets = budgets.filter((b) => b.month === now.getMonth() + 1 && b.year === now.getFullYear());
  const monthExp = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const liveAlerts = [...alerts];
  const totalBudget = monthBudgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = monthExp.reduce((s, e) => s + e.amount, 0);
  if (totalBudget > 0 && totalSpent >= totalBudget * 0.85) {
    liveAlerts.unshift({
      _id: 'live-budget-threshold',
      type: 'budget',
      title: totalSpent >= totalBudget ? 'Budget Exceeded' : 'Budget Warning (≥85%)',
      message: `Monthly spending has reached ${Math.round((totalSpent / totalBudget) * 100)}% of your total budget.`,
      severity: totalSpent >= totalBudget ? 'danger' : 'warning',
      read: false,
      createdAt: now.toISOString(),
    });
  }

  res.json(liveAlerts);
}

export async function pushSync(req, res) {
  try {
    const ops = Array.isArray(req.body?.operations) ? req.body.operations : [];
    const result = await applyOfflineSyncOperations(req.userId, ops);
    res.json(result);
  } catch (err) {
    console.error('Sync push error:', err.message);
    res.status(500).json({ message: 'Failed to synchronize offline operations' });
  }
}

export async function listBackups(req, res) {
  const backups = await repos.backups.find({ userId: req.userId }, { sort: { createdAt: -1 }, limit: 20 });
  res.json(
    backups.map((b) => ({
      _id: b._id,
      label: b.label,
      source: b.source,
      checksum: b.checksum,
      createdAt: b.createdAt,
      counts: {
        expenses: b.data?.expenses?.length || 0,
        income: b.data?.income?.length || 0,
        budgets: b.data?.budgets?.length || 0,
      },
    }))
  );
}

export async function createBackup(req, res) {
  const label = sanitizeString(req.body?.label || 'Manual Restore Point', 100);
  const snap = await createRestorePoint(req.userId, label, 'manual');
  res.status(201).json({ _id: snap._id, label: snap.label, checksum: snap.checksum, createdAt: snap.createdAt });
}

export async function restoreBackup(req, res) {
  const snap = await repos.backups.findOne({ _id: req.params.id, userId: req.userId });
  if (!snap || !snap.data) return res.status(404).json({ message: 'Backup snapshot not found' });

  await createRestorePoint(req.userId, 'Pre-Restore Safety Snapshot', 'pre-restore');
  const d = snap.data;

  await Promise.all([
    repos.expenses.deleteMany({ userId: req.userId }),
    repos.income.deleteMany({ userId: req.userId }),
    repos.budgets.deleteMany({ userId: req.userId }),
  ]);

  if (d.expenses?.length) await repos.expenses.insertMany(d.expenses.map((x) => ({ ...x, _id: undefined, userId: req.userId })));
  if (d.income?.length) await repos.income.insertMany(d.income.map((x) => ({ ...x, _id: undefined, userId: req.userId })));
  if (d.budgets?.length) await repos.budgets.insertMany(d.budgets.map((x) => ({ ...x, _id: undefined, userId: req.userId })));

  res.json({ message: 'Workspace restored from backup snapshot' });
}
