import { useState } from 'react';
import { FileSpreadsheet, CheckCircle2, AlertTriangle } from 'lucide-react';
import Modal from '../ui/Modal';
import { aiService } from '../../services/services';
import { formatCurrency } from '../../utils/constants';

export default function StatementImportModal({ open, onClose, onImported }) {
  const [preview, setPreview] = useState(null);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const res = await aiService.previewStatement(file);
      setPreview(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not parse statement file');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmImport() {
    if (!preview) return;
    const toImport = skipDuplicates
      ? preview.transactions.filter((t) => !t.isDuplicate)
      : preview.transactions;

    if (toImport.length === 0) {
      setError('No non-duplicate transactions selected to import.');
      return;
    }

    setLoading(true);
    try {
      const res = await aiService.confirmStatement(toImport);
      setPreview(null);
      onImported(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} title="Bank Statement Import (CSV / Excel XML / PDF)" onClose={onClose} maxWidth="max-w-2xl">
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
          <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Automatic Extraction, Duplicate Detection & ML Categorization</span>
          </div>
          <p>Upload `.csv`, `.xls`/`.xml` (SpreadsheetML), `.pdf` text statements, or `.txt` exports.</p>
        </div>

        <input
          type="file"
          accept=".csv,.tsv,.xls,.xml,.pdf,.txt"
          onChange={handleFileSelect}
          className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 dark:file:bg-emerald-950/60 file:text-emerald-700 dark:file:text-emerald-300"
        />

        {loading && <p className="text-xs text-slate-500">Analyzing statement transactions...</p>}
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        {preview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                Extracted <strong>{preview.transactions.length}</strong> transactions ({preview.duplicateCount} potential duplicate(s))
              </span>
              <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={skipDuplicates}
                  onChange={(e) => setSkipDuplicates(e.target.checked)}
                  className="accent-emerald-600"
                />
                Skip detected duplicates
              </label>
            </div>

            <div className="max-h-60 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {preview.transactions.slice(0, 30).map((t, i) => (
                <div key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {t.description || t.merchant || t.categoryOrSource}
                    </p>
                    <p className="text-slate-500">
                      {t.date} · {t.type.toUpperCase()} · {t.categoryOrSource}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    {t.isDuplicate ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="w-3 h-3" aria-hidden="true" /> Duplicate
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> New
                      </span>
                    )}
                    <span className="font-semibold tabular-nums">{formatCurrency(t.amount)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-lg">
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmImport}
                className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              >
                Import Selected
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
