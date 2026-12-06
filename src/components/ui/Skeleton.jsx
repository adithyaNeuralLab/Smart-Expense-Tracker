export function SkeletonBlock({ className = 'h-24 w-full' }) {
  return <div className={`bg-slate-200/70 dark:bg-slate-800 rounded-2xl animate-pulse ${className}`} />;
}
