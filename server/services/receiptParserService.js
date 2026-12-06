import { predictExpenseCategory } from './categorizerService.js';
import { sanitizeString } from '../middleware/validate.js';

export async function parseReceiptText(userId, rawText) {
  const text = String(rawText || '');
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Extract merchant from first meaningful non-numeric header line
  const merchantLine = lines.find((l) => l.length >= 3 && !/^\d+$/.test(l) && !/invoice|receipt|tax|total|date/i.test(l)) || lines[0] || 'Unknown Merchant';
  const merchant = sanitizeString(merchantLine, 120);

  // Extract total amount (prioritize lines containing total / grand total / amount / paid)
  let amount = 0;
  const totalRegex = /(?:grand\s*total|net\s*total|total\s*amount|total|amount\s*paid|paid)\s*[:\-]?\s*(?:₹|rs\.?|inr|\$|€|£)?\s*([\d,]+(?:\.\d{1,2})?)/i;
  for (const line of lines) {
    const m = line.match(totalRegex);
    if (m) {
      const val = Number(m[1].replace(/,/g, ''));
      if (Number.isFinite(val) && val > amount) amount = val;
    }
  }
  if (!amount) {
    const allNumbers = Array.from(text.matchAll(/(?:₹|rs\.?|\$|€|£)?\s*(\d{1,7}\.\d{2})/gi))
      .map((m) => Number(m[1]))
      .filter((n) => Number.isFinite(n) && n > 0 && n < 1000000);
    if (allNumbers.length > 0) amount = Math.max(...allNumbers);
  }

  // Extract tax amount (GST / VAT / CGST / SGST / Tax)
  let taxAmount = 0;
  const taxMatch = text.match(/(?:gst|cgst|sgst|vat|tax)\s*[:\-]?\s*(?:₹|rs\.?|\$|€|£)?\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (taxMatch) {
    const val = Number(taxMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val >= 0 && val < amount) taxAmount = val;
  }

  // Extract date (YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY)
  let date = new Date().toISOString().slice(0, 10);
  const isoMatch = text.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  const dmyMatch = text.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (isoMatch) {
    const candidate = new Date(`${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`);
    if (!Number.isNaN(candidate.getTime())) date = candidate.toISOString().slice(0, 10);
  } else if (dmyMatch) {
    const candidate = new Date(`${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`);
    if (!Number.isNaN(candidate.getTime())) date = candidate.toISOString().slice(0, 10);
  }

  const prediction = await predictExpenseCategory(userId, text.slice(0, 300), merchant);

  return {
    merchant,
    amount: Math.round(amount * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    date,
    category: prediction.category,
    confidence: prediction.confidence,
    description: `${merchant} receipt`,
  };
}
