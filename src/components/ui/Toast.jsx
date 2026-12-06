import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const STYLES = {
  success: 'bg-emerald-600 text-white border-emerald-500',
  error: 'bg-red-600 text-white border-red-500',
  info: 'bg-blue-600 text-white border-blue-500',
  warning: 'bg-amber-600 text-white border-amber-500',
};

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

export default function Toast({ toast, onDismiss }) {
  const Icon = toast ? ICONS[toast.type] || CheckCircle2 : CheckCircle2;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="fixed top-5 right-5 z-[100] pointer-events-none"
    >
      {toast && (
        <div
          className={`${STYLES[toast.type] || STYLES.success} pointer-events-auto border px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 min-w-[240px] max-w-sm animate-[slideIn_0.22s_ease-out]`}
        >
          <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span className="text-sm font-medium flex-1">{toast.message}</span>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-white/20 transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
