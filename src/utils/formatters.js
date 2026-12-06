const CURRENCY_LOCALES = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function getActiveCurrency() {
  try {
    const raw = localStorage.getItem('user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.currency && CURRENCY_LOCALES[parsed.currency]) {
        return parsed.currency;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return 'INR';
}

export function getCurrencySymbol(currencyCode = null) {
  const code = currencyCode || getActiveCurrency();
  return CURRENCY_SYMBOLS[code] || '₹';
}

export function formatCurrency(amount, currencyCode = null) {
  const code = currencyCode && CURRENCY_LOCALES[currencyCode] ? currencyCode : getActiveCurrency();
  const locale = CURRENCY_LOCALES[code] || 'en-IN';
  const n = Number(amount) || 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
}

export function formatCompactCurrency(amount, currencyCode = null) {
  const symbol = getCurrencySymbol(currencyCode);
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1_000_000) return `${symbol}${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${symbol}${(n / 1_000).toFixed(1)}k`;
  return `${symbol}${n}`;
}

export function formatDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
