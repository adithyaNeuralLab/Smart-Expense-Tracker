import { FileText, Download, Printer, FileSpreadsheet } from 'lucide-react';
import { formatCurrency } from '../../utils/constants';

export default function ReportSummaryCard({ data, onDownloadCsv, onDownloadExcel, onDownloadPdf, onPrint }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Report: {data.label}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {data.transactionCount} transactions · Recorded tax: {formatCurrency(data.totalTax || 0)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button type="button" onClick={onPrint} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-medium px-3 py-2 rounded-lg">
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print
          </button>
          <button type="button" onClick={onDownloadPdf} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-medium px-3 py-2 rounded-lg">
            <Download className="w-4 h-4 text-red-500" aria-hidden="true" />
            PDF
          </button>
          <button type="button" onClick={onDownloadExcel} className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-medium px-3 py-2 rounded-lg">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Excel (.xls)
          </button>
          <button type="button" onClick={onDownloadCsv} className="inline-flex items-center gap-1.5 bg-slate-800 dark:bg-emerald-600 hover:bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-lg">
            <Download className="w-4 h-4" aria-hidden="true" />
            CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox label="Total Income" value={formatCurrency(data.totalIncome)} color="text-emerald-600 dark:text-emerald-400" />
        <StatBox label="Total Expenses" value={formatCurrency(data.totalExpenses)} color="text-red-600 dark:text-red-400" />
        <StatBox label="Net Cash Flow" value={formatCurrency(data.savings)} color={data.savings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'} sub={`${Math.round(data.savingsRate)}% savings rate`} />
        <StatBox label="Avg Daily Spending" value={formatCurrency(data.avgDaily)} color="text-blue-600 dark:text-blue-400" />
      </div>
    </div>
  );
}

function StatBox({ label, value, color, sub }) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4">
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}
