import { parse } from 'csv-parse/sync';
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  parsePositiveNumber,
  parseValidDate,
  sanitizeCsvCell,
  sanitizeString,
} from '../middleware/validate.js';

export function parseExpenseCsvBuffer(buffer, maxRows = 500) {
  const text = buffer.toString('utf8');
  const records = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
    relax_column_count: true,
  });

  if (records.length > maxRows) {
    throw new Error(`CSV exceeds maximum allowed ${maxRows} rows per import`);
  }

  const validRows = [];
  const errors = [];

  records.forEach((raw, idx) => {
    const rowNumber = idx + 2;
    const normalized = {};
    for (const [k, v] of Object.entries(raw)) {
      normalized[k.trim().toLowerCase()] = v;
    }

    const amount = parsePositiveNumber(normalized.amount);
    const date = parseValidDate(normalized.date);
    const categoryRaw = sanitizeString(normalized.category || 'Other', 40);
    const category = EXPENSE_CATEGORIES.includes(categoryRaw) ? categoryRaw : 'Other';
    const paymentRaw = sanitizeString(normalized.paymentmethod || normalized['payment method'] || normalized.payment || 'UPI', 40);
    const paymentMethod = PAYMENT_METHODS.includes(paymentRaw) ? paymentRaw : 'UPI';
    const description = sanitizeString(normalized.description || normalized.note || '', 500);

    if (!amount) {
      errors.push(`Row ${rowNumber}: invalid or missing positive amount`);
      return;
    }
    if (!date) {
      errors.push(`Row ${rowNumber}: invalid or missing date`);
      return;
    }

    validRows.push({
      amount,
      category,
      date,
      paymentMethod,
      description,
    });
  });

  return { validRows, errors };
}

export function buildSafeCsv(headers, rows) {
  const encodeRow = (cells) =>
    cells
      .map((cell) => `"${sanitizeCsvCell(cell).replace(/"/g, '""')}"`)
      .join(',');

  return [encodeRow(headers), ...rows.map(encodeRow)].join('\n');
}
