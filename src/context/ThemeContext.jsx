import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'theme-preference';

function resolveSystemDark() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyThemeToDocument(preference) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  const scheme = preference === 'light' || preference === 'dark' ? preference : 'light dark';
  if (meta) meta.setAttribute('content', scheme);

  const isDark = preference === 'dark' || (preference === 'system' && resolveSystemDark());
  document.documentElement.classList.toggle('dark', isDark);
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'system';
    } catch {
      return 'system';
    }
  });

  const [systemDark, setSystemDark] = useState(resolveSystemDark);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme, systemDark]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setThemeState(next);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener?.('change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function setTheme(next) {
    const normalized = next === 'light' || next === 'dark' ? next : 'system';
    setThemeState(normalized);
    try {
      if (normalized === 'system') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, normalized);
      }
    } catch {
      // Ignore storage errors
    }
  }

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, systemDark, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
