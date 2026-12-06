import { useState, useId } from 'react';
import { ScanLine, Check } from 'lucide-react';
import Modal from '../ui/Modal';
import { aiService } from '../../services/services';
import { extractTextFromReceiptImage } from '../../utils/receiptOcr';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../utils/constants';

export default function ReceiptScannerModal({ open, onClose, onSaveExpense }) {
  const fileId = useId();
  const textId = useId();

  const [rawText, setRawText] = useState('');
  const [ocrProgress, setOcrProgress] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [error, setError] = useState('');

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setOcrProgress(0);
    try {
      const text = await extractTextFromReceiptImage(file, setOcrProgress);
      setRawText(text);
      if (text.trim()) {
        await runParser(text);
      } else {
        setError('Could not detect text from image. You can paste receipt text below.');
      }
    } catch {
      setError('OCR scan failed on this image. You can paste receipt text below.');
    } finally {
      setOcrProgress(null);
    }
  }

  async function runParser(textOverride = null) {
    const target = textOverride ?? rawText;
    if (!target.trim()) return;
    setParsing(true);
    setError('');
    try {
      const parsed = await aiService.parseReceipt(target);
      setExtracted({
        ...parsed,
        paymentMethod: 'UPI',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to parse receipt text');
    } finally {
      setParsing(false);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    if (!extracted) return;
    await onSaveExpense({
      amount: Number(extracted.amount),
      category: extracted.category,
      date: extracted.date,
      paymentMethod: extracted.paymentMethod,
      merchant: extracted.merchant,
      taxAmount: Number(extracted.taxAmount) || 0,
      description: extracted.description,
      receiptNote: rawText.slice(0, 500),
    });
    setRawText('');
    setExtracted(null);
  }

  return (
    <Modal open={open} title="Smart Receipt Scanner (OCR)" onClose={onClose} maxWidth="max-w-xl">
      <div className="space-y-4">
        <div>
          <label htmlFor={fileId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Upload or Capture Receipt Image
          </label>
          <input
            id={fileId}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
            className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 dark:file:bg-emerald-950/60 file:text-emerald-700 dark:file:text-emerald-300"
          />
          {ocrProgress !== null && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5">
              Scanning receipt text... {ocrProgress}%
            </p>
          )}
        </div>

        <div>
          <label htmlFor={textId} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Extracted / Pasted Receipt Text
          </label>
          <textarea
            id={textId}
            rows={3}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="e.g. FreshMart Groceries&#10;Date: 2026-12-05&#10;GST: 45.00&#10;Grand Total: 945.00"
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-xs font-mono"
          />
          <button
            type="button"
            disabled={parsing || !rawText.trim()}
            onClick={() => runParser()}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 dark:bg-slate-700 text-white rounded-lg disabled:opacity-50"
          >
            <ScanLine className="w-3.5 h-3.5" aria-hidden="true" />
            {parsing ? 'Extracting Fields...' : 'Extract Merchant, Amount, Tax & Category'}
          </button>
        </div>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        {extracted && (
          <form onSubmit={handleConfirm} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Confirm Extracted Details (AI Category Confidence: {Math.round((extracted.confidence || 0.5) * 100)}%)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Merchant</label>
                <input
                  type="text"
                  required
                  value={extracted.merchant}
                  onChange={(e) => setExtracted({ ...extracted, merchant: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Total Amount</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={extracted.amount}
                  onChange={(e) => setExtracted({ ...extracted, amount: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Tax</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={extracted.taxAmount}
                  onChange={(e) => setExtracted({ ...extracted, taxAmount: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={extracted.date}
                  onChange={(e) => setExtracted({ ...extracted, date: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={extracted.category}
                  onChange={(e) => setExtracted({ ...extracted, category: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                >
                  {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">Payment Method</label>
                <select
                  value={extracted.paymentMethod}
                  onChange={(e) => setExtracted({ ...extracted, paymentMethod: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
                >
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Save Expense
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
