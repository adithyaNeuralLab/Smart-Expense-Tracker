import bcrypt from 'bcryptjs';
import { repos } from '../storage/repository.js';
import { signToken } from '../middleware/auth.js';
import { CURRENCIES, THEMES, sanitizeString } from '../middleware/validate.js';
import { seedDataForUser } from '../services/seedService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatUserResponse(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    currency: user.currency || 'INR',
    theme: user.theme || 'system',
    createdAt: user.createdAt,
  };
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
    });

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

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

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

export async function exportAccountData(req, res) {
  try {
    const userId = req.userId;
    const [expenses, income, budgets, recurring, goals] = await Promise.all([
      repos.expenses.find({ userId }, { sort: { date: -1 } }),
      repos.income.find({ userId }, { sort: { date: -1 } }),
      repos.budgets.find({ userId }),
      repos.recurring.find({ userId }),
      repos.goals.find({ userId }),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      user: formatUserResponse(req.user),
      expenses,
      income,
      budgets,
      recurring,
      goals,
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
