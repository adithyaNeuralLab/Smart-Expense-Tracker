import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, TrendingUp, Wallet, PiggyBank,
  BarChart3, FileText, User, LogOut, Repeat, Target, X,
  Bot, CreditCard, Calendar, Landmark, Users, Trophy, Wifi, WifiOff, RefreshCw,
} from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import { collabService } from '../../services/services';
import { clearOfflineQueue, getOfflineQueue } from '../../utils/offlineQueue';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/income', label: 'Income', icon: TrendingUp },
  { to: '/budget', label: 'Budget', icon: PiggyBank },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/recurring', label: 'Recurring', icon: Repeat },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/wealth', label: 'Accounts & Wealth', icon: Landmark },
  { to: '/goals', label: 'Savings Goals', icon: Target },
  { to: '/shared', label: 'Shared Finance', icon: Users },
  { to: '/challenges', label: 'Challenges', icon: Trophy },
  { to: '/analysis', label: 'Financial Analysis', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/profile', label: 'Profile & Security', icon: User },
];

export default function Sidebar({ user, onLogout, onNav, onCloseDrawer, showClose = false }) {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [queuedCount, setQueuedCount] = useState(() => getOfflineQueue().length);
  const [syncing, setSyncing] = useState(false);

  async function syncPending() {
    const queue = getOfflineQueue();
    if (queue.length === 0 || !navigator.onLine) return;
    setSyncing(true);
    try {
      await collabService.pushSync(queue);
      clearOfflineQueue();
      setQueuedCount(0);
    } catch {
      // Retry on next connectivity event
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      syncPending();
    };
    const onOffline = () => setOnline(false);
    const onQueue = (e) => setQueuedCount(typeof e.detail === 'number' ? e.detail : getOfflineQueue().length);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('offline-queue-changed', onQueue);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('offline-queue-changed', onQueue);
    };
  }, []);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm shadow-emerald-600/25">
            <Wallet className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base block leading-tight">
              ExpenseTracker
            </span>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              v3.0 AI Finance
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeToggle compact />
          {showClose && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass} onClick={onNav}>
            <item.icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-[11px]">
          <span className={`inline-flex items-center gap-1.5 font-medium ${online ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {online ? <Wifi className="w-3.5 h-3.5" aria-hidden="true" /> : <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />}
            {online ? 'Online & Synced' : 'Offline Mode'}
          </span>
          {queuedCount > 0 && (
            <button
              type="button"
              onClick={syncPending}
              disabled={!online || syncing}
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
              Sync ({queuedCount})
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold text-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            title="Logout"
            className="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
