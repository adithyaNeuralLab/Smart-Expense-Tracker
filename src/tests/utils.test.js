import { describe, it, expect, beforeEach } from 'vitest';
import { formatCurrency, formatCompactCurrency } from '../utils/formatters';
import { sanitizeCsvCell, buildCsvContent } from '../utils/csv';
import { evaluatePasswordStrength, isValidEmail } from '../utils/validators';

describe('Frontend Utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('formats currency according to active preference', () => {
    expect(formatCurrency(1500, 'INR')).toContain('1,500');
    expect(formatCurrency(1500, 'USD')).toContain('$1,500');
    expect(formatCompactCurrency(2500, 'USD')).toBe('$2.5k');
  });

  it('sanitizes CSV formula injection characters', () => {
    expect(sanitizeCsvCell('=HYPERLINK("http://evil")')).toBe("'=HYPERLINK(\"http://evil\")");
    expect(sanitizeCsvCell('+cmd')).toBe("'+cmd");
    expect(sanitizeCsvCell('-cmd')).toBe("'-cmd");
    expect(sanitizeCsvCell('@SUM')).toBe("'@SUM");
    const csv = buildCsvContent(['Desc', 'Amt'], [['=1+2', '100']]);
    expect(csv).toContain("\"'=1+2\",\"100\"");
  });

  it('evaluates password strength and validates email format', () => {
    expect(evaluatePasswordStrength('abc').label).toBe('Weak');
    expect(evaluatePasswordStrength('StrongP@ss123').label).toBe('Strong');
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('bad-email')).toBe(false);
  });
});
