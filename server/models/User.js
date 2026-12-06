import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, minlength: 6 },
  currency: { type: String, default: 'INR', enum: ['INR', 'USD', 'EUR', 'GBP'] },
  theme: { type: String, default: 'system', enum: ['system', 'light', 'dark'] },
  monthlySavingsGoalPct: { type: Number, default: 20, min: 0, max: 100 },
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String, default: '' },
  failedLoginAttempts: { type: Number, default: 0 },
  lockoutUntil: { type: Date, default: null },
  dashboardWidgets: {
    type: [String],
    default: ['summary', 'healthScore', 'categoryPie', 'monthlyBar', 'dailyTrend', 'paymentMethods', 'recentExpenses', 'goals'],
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('User', UserSchema);
