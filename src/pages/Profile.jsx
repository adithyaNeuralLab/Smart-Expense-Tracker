import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User as UserIcon, Mail, Calendar, Wallet, Download, Sparkles, Lock, Database,
  ShieldCheck, History, Cloud, Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService, collabService } from '../services/services';
import { CURRENCIES, formatDate } from '../utils/constants';
import ThemeToggle from '../components/ui/ThemeToggle';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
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

  const [twoFaSetup, setTwoFaSetup] = useState(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [sessions, setSessions] = useState([]);
  const [backups, setBackups] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function loadSecurityAndBackups() {
    const [h, sess, bks] = await Promise.all([
      authService.health().catch(() => null),
      authService.sessions().catch(() => []),
      collabService.backups().catch(() => []),
    ]);
    setHealth(h);
    setSessions(sess);
    setBackups(bks);
  }

  useEffect(() => {
    loadSecurityAndBackups();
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

  async function handleSetup2FA() {
    const res = await authService.setup2FA();
    setTwoFaSetup(res);
  }

  async function handleEnable2FA(e) {
    e.preventDefault();
    try {
      const res = await authService.enable2FA(twoFaCode);
      updateUser(res.user);
      setTwoFaSetup(null);
      setTwoFaCode('');
      show('Two-factor authentication enabled');
    } catch (err) {
      show(err.response?.data?.message || 'Invalid 2FA code', 'error');
    }
  }

  async function handleDisable2FA() {
    const res = await authService.disable2FA();
    updateUser(res.user);
    show('Two-factor authentication disabled');
  }

  async function handleExportBackup() {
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
  }

  async function handleDeleteAccount() {
    await authService.deleteAccount();
    logout();
    navigate('/register');
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Profile & Security</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Account settings, 2FA, active sessions, restore points, and data privacy
        </p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">Display & Currency Preferences</h3>
          <div>
            <label htmlFor={nameId} className="block text-sm font-medium mb-1.5">Display Name</label>
            <input id={nameId} type="text" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <div>
            <label htmlFor={currencyId} className="block text-sm font-medium mb-1.5">Preferred Currency</label>
            <select id={currencyId} value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm">
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <p className="block text-sm font-medium mb-2">Color Theme</p>
            <ThemeToggle />
          </div>
          <button type="submit" disabled={savingProfile} className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg">
            {savingProfile ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2"><Lock className="w-4 h-4 text-emerald-600" aria-hidden="true" /><h3 className="font-semibold text-slate-800 dark:text-slate-100">Change Password</h3></div>
          <div>
            <label htmlFor={currentPwId} className="block text-sm font-medium mb-1.5">Current Password</label>
            <input id={currentPwId} type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <div>
            <label htmlFor={newPwId} className="block text-sm font-medium mb-1.5">New Password (6+ chars)</label>
            <input id={newPwId} type="password" minLength={6} required value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <div>
            <label htmlFor={confirmPwId} className="block text-sm font-medium mb-1.5">Confirm New Password</label>
            <input id={confirmPwId} type="password" required value={pwForm.confirmNewPassword} onChange={(e) => setPwForm({ ...pwForm, confirmNewPassword: e.target.value })} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
          </div>
          <button type="submit" disabled={savingPw} className="px-4 py-2 text-sm font-medium text-white bg-slate-800 dark:bg-emerald-600 hover:bg-slate-900 rounded-lg">
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Two-Factor Authentication (TOTP) & Active Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Two-Factor Authentication (2FA)</h3>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${user.twoFactorEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
              {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          {user.twoFactorEnabled ? (
            <button type="button" onClick={handleDisable2FA} className="px-4 py-2 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg">
              Disable 2FA
            </button>
          ) : twoFaSetup ? (
            <form onSubmit={handleEnable2FA} className="space-y-3">
              <p className="text-xs text-slate-500">Add this secret key to Google Authenticator / Authy:</p>
              <code className="block p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs break-all select-all">{twoFaSetup.secret}</code>
              <div className="flex gap-2">
                <input type="text" maxLength={6} required placeholder="6-digit code" value={twoFaCode} onChange={(e) => setTwoFaCode(e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm" />
                <button type="submit" className="px-3.5 py-1.5 text-xs font-medium bg-emerald-600 text-white rounded-lg">Verify & Enable</button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={handleSetup2FA} className="px-4 py-2 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
              Setup Authenticator 2FA
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">Login History & Sessions</h3>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-44 overflow-y-auto">
            {sessions.slice(0, 6).map((s) => (
              <li key={s._id} className="py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-slate-700 dark:text-slate-200 truncate">{s.device}</p>
                  <p className="text-slate-400">{formatDate(s.createdAt)} · {s.status}</p>
                </div>
                {s.active && (
                  <button type="button" onClick={async () => { await authService.revokeSession(s._id); loadSecurityAndBackups(); }} className="text-red-600 hover:underline">
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cloud Sync & Restore Points + Data Export / Delete */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Cloud / Local Restore Points & Data Control</h3>
              <p className="text-xs text-slate-500">Storage: <strong className="uppercase">{health?.storageMode || 'connected'}</strong> · API v{health?.version || '3.0.0'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={async () => { await collabService.createBackup('Manual Snapshot'); show('Restore point created'); loadSecurityAndBackups(); }} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg text-xs font-medium">
              <Database className="w-3.5 h-3.5" aria-hidden="true" /> Create Restore Point
            </button>
            <button type="button" onClick={async () => { await authService.loadDemoData(); show('Sample data loaded'); }} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> Load Sample Data
            </button>
            <button type="button" onClick={handleExportBackup} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-2 rounded-lg text-xs font-medium">
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> Export JSON Backup
            </button>
            <button type="button" onClick={() => setDeleteOpen(true)} className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-medium">
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete Account
            </button>
          </div>
        </div>

        {backups.length > 0 && (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {backups.slice(0, 5).map((b) => (
              <li key={b._id} className="py-2 flex items-center justify-between">
                <span>
                  <strong>{b.label}</strong> ({b.counts?.expenses || 0} expenses, {b.counts?.income || 0} income) · {formatDate(b.createdAt)}
                </span>
                <button type="button" onClick={async () => { await collabService.restoreBackup(b._id); show('Restored from snapshot!'); }} className="text-blue-600 font-medium hover:underline">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Permanently Delete Account"
        message="This will permanently erase your user account and all personal financial records. This action cannot be undone."
        confirmLabel="Delete Forever"
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
      <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-slate-500" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-sm text-slate-800 dark:text-slate-100 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}
