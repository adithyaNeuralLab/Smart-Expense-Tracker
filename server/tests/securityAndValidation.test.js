import { describe, it, expect } from 'vitest';
import { sanitizeObject } from '../middleware/security.js';
import {
  escapeRegex,
  isValidId,
  parseBoundedInt,
  parsePositiveNumber,
  parseValidDate,
  sanitizeCsvCell,
} from '../middleware/validate.js';
import { parseExpenseCsvBuffer, buildSafeCsv } from '../services/csvService.js';

describe('Security & Validation Helpers', () => {
  it('strips NoSQL operators and prototype pollution keys recursively', () => {
    const dirty = JSON.parse(
      '{"email":{"$ne":null},"__proto__":{"polluted":true},"nested":{"$gt":"","a.b":"x","ok":"value"}}'
    );
    const clean = sanitizeObject(dirty);
    expect(clean.email).toEqual({});
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);
    expect(clean.nested).toEqual({ ok: 'value' });
    expect(({}).polluted).toBeUndefined();
  });

  it('escapes regex metacharacters to prevent ReDoS', () => {
    const input = '(a+)+$ .*?[test]';
    const escaped = escapeRegex(input);
    expect(() => new RegExp(escaped, 'i')).not.toThrow();
    expect(escaped).toBe('\\(a\\+\\)\\+\\$ \\.\\*\\?\\[test\\]');
  });

  it('validates 24-hex ObjectId format strictly', () => {
    expect(isValidId('507f1f77bcf86cd799439011')).toBe(true);
    expect(isValidId('not-an-id')).toBe(false);
    expect(isValidId({ $ne: '' })).toBe(false);
  });

  it('validates positive finite numbers and rejects NaN/Infinity/negatives', () => {
    expect(parsePositiveNumber(150.5)).toBe(150.5);
    expect(parsePositiveNumber('99.999')).toBe(100);
    expect(parsePositiveNumber(0)).toBeNull();
    expect(parsePositiveNumber(-50)).toBeNull();
    expect(parsePositiveNumber(Infinity)).toBeNull();
    expect(parsePositiveNumber('abc')).toBeNull();
  });

  it('validates dates and bounded integers', () => {
    expect(parseValidDate('2026-05-10')).toBeInstanceOf(Date);
    expect(parseValidDate('not-a-date')).toBeNull();
    expect(parseValidDate('1800-01-01')).toBeNull();
    expect(parseBoundedInt('6', 1, 12)).toBe(6);
    expect(parseBoundedInt('13', 1, 12)).toBeNull();
  });

  it('neutralizes CSV formula injection payloads (CWE-1236)', () => {
    expect(sanitizeCsvCell('=CMD|"/C calc"!A0')).toBe("'=CMD|\"/C calc\"!A0");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-2+3')).toBe("'-2+3");
    expect(sanitizeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(sanitizeCsvCell('Groceries')).toBe('Groceries');

    const csv = buildSafeCsv(['Note', 'Amount'], [['=1+1', '500']]);
    expect(csv).toContain("\"'=1+1\"");
  });

  it('parses valid expense CSV rows and reports invalid rows safely', () => {
    const csv = [
      'date,category,paymentMethod,amount,description',
      '2026-05-01,Food,UPI,250,Lunch',
      'bad-date,Food,UPI,100,Broken',
      '2026-05-02,Travel,Card,-50,Negative',
    ].join('\n');
    const { validRows, errors } = parseExpenseCsvBuffer(Buffer.from(csv, 'utf8'));
    expect(validRows).toHaveLength(1);
    expect(validRows[0].amount).toBe(250);
    expect(errors).toHaveLength(2);
  });
});
