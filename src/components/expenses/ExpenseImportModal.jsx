import { useState } from 'react';
import { Upload, Download, FileSpreadsheet } from 'lucide-react';
import Modal from '../ui/Modal';
import { downloadCsvFile } from '../../utils/csv';

export default function ExpenseImportModal({ open, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  function handleDownloadTemplate() {
    downloadCsvFile(
      'expense-import-template.csv',
      ['date', 'category', 'paymentMethod', 'amount', 'description'],
      [
        [new Date().toISOString().slice(0, 10), 'Food', 'UPI', '450', 'Lunch'],
        [new Date().toISOString().slice(0, 10), 'Transportation', 'Cash', '180', 'Metro card recharge'],
      ]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      await onImport(file);
      setFile(null);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal open={open} title="Import Expenses from CSV" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-2">
          <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Required CSV Columns</span>
          </div>
          <p>
            Include headers: <code className="px-1 py-0.5 bg-slate-200/70 dark:bg-slate-700 rounded">date</code>,{' '}
            <code className="px-1 py-0.5 bg-slate-200/70 dark:bg-slate-700 rounded">amount</code>, and optional{' '}
            <code className="px-1 py-0.5 bg-slate-200/70 dark:bg-slate-700 rounded">category</code>,{' '}
            <code className="px-1 py-0.5 bg-slate-200/70 dark:bg-slate-700 rounded">paymentMethod</code>,{' '}
            <code className="px-1 py-0.5 bg-slate-200/70 dark:bg-slate-700 rounded">description</code> (max 500 rows, 2MB).
          </p>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download sample CSV template
          </button>
        </div>

        <div>
          <label htmlFor="csv-upload-input" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Select CSV File
          </label>
          <input
            id="csv-upload-input"
            type="file"
            accept=".csv,text/csv"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 dark:file:bg-emerald-950/60 file:text-emerald-700 dark:file:text-emerald-300 hover:file:bg-emerald-100"
          />
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!file || uploading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            {uploading ? 'Importing...' : 'Import CSV'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
