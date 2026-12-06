import { parse } from 'csv-parse/sync';
import { repos } from '../storage/repository.js';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  parsePositiveNumber,
  parseValidDate,
  sanitizeString,
} from '../middleware/validate.js';
import { predictExpenseCategory } from './categorizerService.js';

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseSpreadsheetXml(text) {
  const rows = [];
  const rowMatches = text.match(/<Row[^>]*>[\s\S]*?<\/Row>/gi) || [];
  for (const rowXml of rowMatches) {
    const cells = [];
    const cellMatches = rowXml.match(/<Cell[^>]*>[\s\S]*?<\/Cell>/gi) || [];
    for (const c of cellMatches) {
      const dataMatch = c.match(/<Data[^>]*>([\s\S]*?)<\/Data>/i);
      cells.push(dataMatch ? decodeXmlEntities(dataMatch[1].trim()) : '');
    }
    if (cells.some(Boolean)) rows.push(cells);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cells[i] ?? '';
    });
    return obj;
  });
}

function parsePdfTextLines(buffer) {
  const raw = buffer.toString('latin1');
  // Extract readable ASCII text lines from PDF text blocks or plain text fallback
  const extracted = [];
  const parenStrings = raw.match(/\(([^()]{3,120})\)/g) || [];
  const textCorpus = parenStrings.length > 0
    ? parenStrings.map((s) => s.slice(1, -1)).join('\n')
    : buffer.toString('utf8');

  for (const line of textCorpus.split(/\r?\n/)) {
    const match = line.match(/(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\s+(.+?)\s+([-+]?[\d,]+(?:\.\d{1,2})?)\s*(CR|DR|DEBIT|CREDIT)?$/i);
    if (match) {
      extracted.push({
        date: match[1],
        description: match[2].trim(),
        amount: match[3].replace(/,/g, ''),
        type: /CR|CREDIT/i.test(match[4] || '') ? 'income' : 'expense',
      });
    }
  }
  return extracted;
}

export async function parseAndAnalyzeStatement(userId, buffer, filename = 'statement.csv') {
  const lower = filename.toLowerCase();
  const text = buffer.toString('utf8');
  let rawRows = [];

  if (lower.endsWith('.pdf')) {
    rawRows = parsePdfTextLines(buffer);
  } else if (lower.endsWith('.xls') || lower.endsWith('.xml') || text.trimStart().startsWith('<?xml')) {
    rawRows = parseSpreadsheetXml(text);
  } else {
    rawRows = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_column_count: true,
    });
  }

  if (rawRows.length > 500) {
    throw new Error('Statement exceeds 500-row per-upload safety limit');
  }

  const [existingExpenses, existingIncomes] = await Promise.all([
    repos.expenses.find({ userId }),
    repos.income.find({ userId }),
  ]);

  const existingKeys = new Set([
    ...existingExpenses.map((e) => `exp:${new Date(e.date).toISOString().slice(0, 10)}:${Number(e.amount)}:${(e.description || '').toLowerCase().trim()}`),
    ...existingIncomes.map((i) => `inc:${new Date(i.date).toISOString().slice(0, 10)}:${Number(i.amount)}:${(i.description || '').toLowerCase().trim()}`),
  ]);

  const parsedTransactions = [];
  const skippedRows = [];

  for (let idx = 0; idx < rawRows.length; idx++) {
    const raw = rawRows[idx];
    const norm = {};
    for (const [k, v] of Object.entries(raw)) {
      norm[String(k).trim().toLowerCase()] = v;
    }

    const date = parseValidDate(norm.date || norm['transaction date'] || norm['value date']);
    const debit = parsePositiveNumber(norm.debit || norm.withdrawal || norm['debit amount']);
    const credit = parsePositiveNumber(norm.credit || norm.deposit || norm['credit amount']);
    const rawAmt = parsePositiveNumber(String(norm.amount || '').replace(/,/g, ''));
    const amount = credit || debit || rawAmt;

    if (!date || !amount) {
      skippedRows.push(`Row ${idx + 1}: invalid date or amount`);
      continue;
    }

    const typeHint = String(norm.type || '').toLowerCase();
    const isIncome = Boolean(credit) || typeHint === 'income' || typeHint === 'credit';
    const description = sanitizeString(norm.description || norm.narration || norm.particulars || norm.merchant || '', 500);
    const merchant = sanitizeString(norm.merchant || description.split(/[-/]/)[0] || '', 120);
    const isoDate = date.toISOString().slice(0, 10);

    let categoryOrSource;
    if (isIncome) {
      const src = sanitizeString(norm.source || norm.category || 'Other', 40);
      categoryOrSource = INCOME_SOURCES.includes(src) ? src : 'Salary';
    } else {
      const explicitCat = sanitizeString(norm.category || '', 40);
      if (EXPENSE_CATEGORIES.includes(explicitCat)) {
        categoryOrSource = explicitCat;
      } else {
        const predicted = await predictExpenseCategory(userId, description, merchant);
        categoryOrSource = predicted.category;
      }
    }

    const pmRaw = sanitizeString(norm.paymentmethod || norm['payment method'] || 'Bank Transfer', 40);
    const paymentMethod = PAYMENT_METHODS.includes(pmRaw) ? pmRaw : 'Bank Transfer';

    const dedupKey = `${isIncome ? 'inc' : 'exp'}:${isoDate}:${amount}:${description.toLowerCase().trim()}`;
    const isDuplicate = existingKeys.has(dedupKey);
    existingKeys.add(dedupKey);

    parsedTransactions.push({
      type: isIncome ? 'income' : 'expense',
      date: isoDate,
      amount,
      categoryOrSource,
      paymentMethod,
      merchant,
      description,
      isDuplicate,
    });
  }

  return {
    totalRows: rawRows.length,
    transactions: parsedTransactions,
    duplicateCount: parsedTransactions.filter((t) => t.isDuplicate).length,
    skippedRows: skippedRows.slice(0, 15),
  };
}
