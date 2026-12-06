import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { repos } from '../storage/repository.js';
import { signToken } from '../middleware/auth.js';
import { CURRENCIES, THEMES, sanitizeString } from '../middleware/validate.js';
import { seedDataForUser } from '../services/seedService.js';
import { buildOtpAuthUri, generateBase32Secret, verifyTotpCode } from '../services/twoFactorService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatUserResponse(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    currency: user.currency || 'INR',
    theme: user.theme || 'system',
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    dashboardWidgets: user.dashboardWidgets || [
      'summary', 'healthScore', 'categoryPie', 'monthlyBar', 'dailyTrend', 'paymentMethods', 'recentExpenses', 'goals',
    ],
    createdAt: user.createdAt,
  };
}

async function recordSession(userId, req, status = 'success') {
  try {
    const sessionId = crypto.randomBytes(8).toString('hex');
    const device = sanitizeString(req.headers['user-agent'] || 'Web Client', 160);
    const ip = sanitizeString(req.ip || '127.0.0.1', 64);
    await repos.sessions.create({
      userId,
      sessionId,
      device,
      ip,
      status,
      active: status === 'success',
      lastActiveAt: new Date(),
    });
    return sessionId;
  } catch {
    return null;
  }
}

export async function register(req, res) {
  try {
    const rawName = req.body?.name;
    const rawEmail = req.body?.email;
    const password = req.body?.password;
    const confirmPassword = req.body?.confirmPassword;

    if (
      typeof rawName !== 'string' ||
      typeof rawEmail !== 'string' ||
      typeof password !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const name = sanitizeString(rawName, 100);
    const email = rawEmail.trim().toLowerCase();

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (password.length < 6 || password.length > 72) {
      return res.status(400).json({ message: 'Password must be between 6 and 72 characters' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const existing = await repos.users.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await repos.users.create({
      name,
      email,
      password: hashed,
      currency: 'INR',
      theme: 'system',
      twoFactorEnabled: false,
      failedLoginAttempts: 0,
    });

    await recordSession(String(user._id), req, 'success');
    const token = signToken(user._id);
    res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
}

export async function login(req, res) {
  try {
    const rawEmail = req.body?.email;
    const password = req.body?.password;
    const totpCode = req.body?.totpCode;

    if (typeof rawEmail !== 'string' || typeof password !== 'string' || !rawEmail.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    if (password.length > 72) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const email = rawEmail.trim().toLowerCase();
    const user = await repos.users.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.lockoutUntil && new Date(user.lockoutUntil).getTime() > Date.now()) {
      return res.status(423).json({ message: 'Account temporarily locked due to repeated failed attempts. Try again later.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const nextAttempts = Number(user.failedLoginAttempts || 0) + 1;
      const lockoutUntil = nextAttempts >= 5 ? new Date(Date.now() + 10 * 60 * 1000) : null;
      await repos.users.updateOne({ _id: user._id }, { failedLoginAttempts: nextAttempts, lockoutUntil });
      await recordSession(String(user._id), req, 'failed');
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!totpCode) {
        return res.status(202).json({ requires2FA: true, message: 'Two-factor authentication code required' });
      }
      if (!verifyTotpCode(user.twoFactorSecret, totpCode)) {
        return res.status(401).json({ message: 'Invalid two-factor authentication code' });
      }
    }

    await repos.users.updateOne({ _id: user._id }, { failedLoginAttempts: 0, lockoutUntil: null });
    await recordSession(String(user._id), req, 'success');

    const token = signToken(user._id);
    res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error during login' });
  }
}

export async function getProfile(req, res) {
  res.json({ user: formatUserResponse(req.user) });
}

export async function updateProfile(req, res) {
  try {
    const updates = {};
    if (req.body?.name !== undefined) {
      const name = sanitizeString(req.body.name, 100);
      if (!name) return res.status(400).json({ message: 'Name cannot be empty' });
      updates.name = name;
    }
    if (req.body?.currency !== undefined) {
      if (!CURRENCIES.includes(req.body.currency)) {
        return res.status(400).json({ message: 'Unsupported currency' });
      }
      updates.currency = req.body.currency;
    }
    if (req.body?.theme !== undefined) {
      if (!THEMES.includes(req.body.theme)) {
        return res.status(400).json({ message: 'Invalid theme preference' });
      }
      updates.theme = req.body.theme;
    }
    if (Array.isArray(req.body?.dashboardWidgets)) {
      updates.dashboardWidgets = req.body.dashboardWidgets
        .map((w) => sanitizeString(w, 40))
        .filter(Boolean)
        .slice(0, 12);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided for update' });
    }

    const updated = await repos.users.updateOne({ _id: req.userId }, updates);
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.json({ user: formatUserResponse(updated) });
  } catch (err) {
    console.error('Update profile error:', err.message);
    res.status(500).json({ message: 'Failed to update profile' });
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body || {};
    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmNewPassword !== 'string'
    ) {
      return res.status(400).json({ message: 'All password fields are required' });
    }
    if (newPassword.length < 6 || newPassword.length > 72) {
      return res.status(400).json({ message: 'New password must be between 6 and 72 characters' });
    }
    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    const user = await repos.users.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await repos.users.updateOne({ _id: req.userId }, { password: hashed });
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err.message);
    res.status(500).json({ message: 'Failed to update password' });
  }
}

export async function setup2FA(req, res) {
  const secret = generateBase32Secret();
  await repos.users.updateOne({ _id: req.userId }, { twoFactorSecret: secret });
  const otpauthUri = buildOtpAuthUri(req.user.email, secret);
  res.json({ secret, otpauthUri });
}

export async function enable2FA(req, res) {
  const { code } = req.body || {};
  const user = await repos.users.findById(req.userId);
  if (!user?.twoFactorSecret) {
    return res.status(400).json({ message: 'Generate a 2FA secret first' });
  }
  if (!verifyTotpCode(user.twoFactorSecret, code)) {
    return res.status(400).json({ message: 'Invalid verification code' });
  }
  const updated = await repos.users.updateOne({ _id: req.userId }, { twoFactorEnabled: true });
  res.json({ user: formatUserResponse(updated), message: 'Two-factor authentication enabled' });
}

export async function disable2FA(req, res) {
  const updated = await repos.users.updateOne(
    { _id: req.userId },
    { twoFactorEnabled: false, twoFactorSecret: '' }
  );
  res.json({ user: formatUserResponse(updated), message: 'Two-factor authentication disabled' });
}

export async function getSessions(req, res) {
  const sessions = await repos.sessions.find({ userId: req.userId }, { sort: { createdAt: -1 }, limit: 20 });
  res.json(sessions);
}

export async function revokeSession(req, res) {
  const updated = await repos.sessions.updateOne(
    { _id: req.params.id, userId: req.userId },
    { active: false, status: 'revoked' }
  );
  if (!updated) return res.status(404).json({ message: 'Session not found' });
  res.json(updated);
}

export async function exportAccountData(req, res) {
  try {
    const userId = req.userId;
    const [expenses, income, budgets, recurring, goals, accounts, debts, netWorth, investments, sharedGroups] =
      await Promise.all([
        repos.expenses.find({ userId }, { sort: { date: -1 } }),
        repos.income.find({ userId }, { sort: { date: -1 } }),
        repos.budgets.find({ userId }),
        repos.recurring.find({ userId }),
        repos.goals.find({ userId }),
        repos.accounts.find({ userId }),
        repos.debts.find({ userId }),
        repos.netWorth.find({ userId }),
        repos.investments.find({ userId }),
        repos.sharedGroups.find({ userId }),
      ]);

    res.json({
      exportedAt: new Date().toISOString(),
      user: formatUserResponse(req.user),
      expenses,
      income,
      budgets,
      recurring,
      goals,
      accounts,
      debts,
      netWorth,
      investments,
      sharedGroups,
    });
  } catch (err) {
    console.error('Export data error:', err.message);
    res.status(500).json({ message: 'Failed to export account data' });
  }
}

export async function loadDemoData(req, res) {
  try {
    await seedDataForUser(req.userId, { resetExisting: false });
    res.json({ message: 'Sample data loaded into your account' });
  } catch (err) {
    console.error('Load demo data error:', err.message);
    res.status(500).json({ message: 'Failed to load sample data' });
  }
}

export async function deleteAccountPermanently(req, res) {
  try {
    const userId = req.userId;
    await Promise.all([
      repos.expenses.deleteMany({ userId }),
      repos.income.deleteMany({ userId }),
      repos.budgets.deleteMany({ userId }),
      repos.recurring.deleteMany({ userId }),
      repos.goals.deleteMany({ userId }),
      repos.accounts.deleteMany({ userId }),
      repos.debts.deleteMany({ userId }),
      repos.netWorth.deleteMany({ userId }),
      repos.investments.deleteMany({ userId }),
      repos.sharedGroups.deleteMany({ userId }),
      repos.notifications.deleteMany({ userId }),
      repos.sessions.deleteMany({ userId }),
      repos.backups.deleteMany({ userId }),
      repos.gamification.deleteMany({ userId }),
      repos.users.deleteOne({ _id: userId }),
    ]);
    res.json({ message: 'Account and all personal financial data permanently deleted' });
  } catch (err) {
    console.error('Delete account error:', err.message);
    res.status(500).json({ message: 'Failed to delete account' });
  }
}
