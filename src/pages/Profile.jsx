import { useEffect, useId, useState } from 'react';
import { User as UserIcon, Mail, Calendar, Wallet, Download, Sparkles, Lock, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/services';
import { CURRENCIES, formatDate } from '../utils/constants';
import ThemeToggle from '../components/ui/ThemeToggle';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast, show, dismiss } = useToast();

  const nameId = useId();
  const currencyId = useId();
  const currentPwId = useId();
  const newPwId = useId();
  const confirmPwId = useId();

  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    authService.health().then(setHealth).catch(() => {});
  }, []);

  if (!user) return null;

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile({ name, currency });
      updateUser(res.user);
      show('Profile & currency preferences updated');
    } catch (err) {
      show(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      show('New passwords do not match', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await authService.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      show('Password updated successfully');
    } catch (err) {
      show(err.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setSavingPw(false);
    }
  }

  async function handleExportBackup() {
    try {
      const data = await authService.exportJson();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      show('Full JSON backup downloaded');
    } catch {
      show('Failed to export account backup', 'error');
    }
  }

  async function handleLoadDemo() {
    try {
      await authService.loadDemoData();
      show('Sample transactions, budgets, recurring rules, and goals added');
    } catch {
      show('Failed to load sample data', 'error');
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Profile & Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Manage your account, currency, theme, security, and data backups
        </p>
      </div>

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-white font-bold text-2xl">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <p className="text-emerald-50 text-sm">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoRow icon={UserIcon} label="Full Name" value={user.name} />
          <InfoRow icon={Mail} label="Email Address" value={user.email} />
          {user.createdAt && <InfoRow icon={Calendar} label="Member Since" value={formatDate(user.createdAt)} />}
          <InfoRow icon={Wallet} label="Account ID" value={user.id} />
        </div>
      </div>

      {/* Preferences & Profile Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">Account & Display Preferences</h3>

          <div>
            <label htmlFor={nameId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Display Name
            </label>
            <input
              id={nameId}
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>

          <div>
            <label htmlFor={currencyId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Preferred Currency
            </label>
            <select
              id={currencyId}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Color Theme</p>
            <ThemeToggle />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            {savingProfile ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        {/* Security / Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">Change Password</h3>
          </div>

          <div>
            <label htmlFor={currentPwId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Current Password
            </label>
            <input
              id={currentPwId}
              type="password"
              autoComplete="current-password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor={newPwId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              New Password (6+ chars)
            </label>
            <input
              id={newPwId}
              type="password"
              autoComplete="new-password"
              minLength={6}
              maxLength={72}
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor={confirmPwId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Confirm New Password
            </label>
            <input
              id={confirmPwId}
              type="password"
              autoComplete="new-password"
              required
              value={pwForm.confirmNewPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmNewPassword: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-800 dark:bg-emerald-600 hover:bg-slate-900 dark:hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Data Management & Storage Status */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center flex-shrink-0">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Data Backup & Sample Dataset</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Storage Engine: <strong className="uppercase">{health?.storageMode || 'connected'}</strong> · API v{health?.version || '2.0.0'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Load Sample Data
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export JSON Backup
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
      <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
        <p className="text-sm text-slate-800 dark:text-slate-100 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}
