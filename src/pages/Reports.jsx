import { useEffect, useState } from 'react';
import { AlertCircle, BarChart3 } from 'lucide-react';
import { analyticsService, expenseService, incomeService } from '../services/services';
import { formatCurrency, formatDate, monthName, currentYear } from '../utils/constants';
import { downloadCsvFile } from '../utils/csv';
import { downloadExcelReport, downloadPdfReport } from '../utils/exportFormats';
import ReportFilterBar from '../components/reports/ReportFilterBar';
import ReportSummaryCard from '../components/reports/ReportSummaryCard';
import ReportTransactionsTable from '../components/reports/ReportTransactionsTable';
import CategoryBreakdownList from '../components/analysis/CategoryBreakdownList';

export default function Reports() {
  const [reportType, setReportType] = useState('current');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function getDateRange() {
    const now = new Date();
    if (reportType === 'current') {
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59),
        label: `${monthName(now.getMonth())} ${currentYear()}`,
      };
    }
    if (reportType === 'previous') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return {
        start: prev,
        end: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59),
        label: `${monthName(prev.getMonth())} ${prev.getFullYear()}`,
      };
    }
    return {
      start: new Date(customStart),
      end: new Date(`${customEnd}T23:59:59`),
      label: `${customStart} to ${customEnd}`,
    };
  }

  async function loadReport() {
    if (reportType === 'custom' && (!customStart || !customEnd)) {
      setError('Please select both start and end dates');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const range = getDateRange();
      const [categories, expenses, incomes] = await Promise.all([
        analyticsService.categories({
          startDate: range.start.toISOString(),
          endDate: range.end.toISOString(),
        }),
        expenseService.list({
          startDate: range.start.toISOString().slice(0, 10),
          endDate: range.end.toISOString().slice(0, 10),
        }),
        incomeService.list({
          startDate: range.start.toISOString().slice(0, 10),
          endDate: range.end.toISOString().slice(0, 10),
        }),
      ]);

      const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
      const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
      const totalTax = expenses.reduce((s, e) => s + (Number(e.taxAmount) || 0), 0);
      const savings = totalIncome - totalExpenses;
      const highestExpense = categories[0] || null;
      const avgDaily =
        expenses.length > 0
          ? totalExpenses / Math.max(1, Math.ceil((range.end - range.start) / (1000 * 60 * 60 * 24)))
          : 0;

      setData({
        label: range.label,
        totalIncome,
        totalExpenses,
        totalTax,
        savings,
        savingsRate: totalIncome > 0 ? (savings / totalIncome) * 100 : 0,
        categories,
        highestExpense,
        avgDaily,
        expenses,
        incomes,
        transactionCount: expenses.length + incomes.length,
      });
    } catch {
      setError('Failed to generate report. Is the server running?');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (reportType !== 'custom') {
      loadReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  function handleDownloadCsv() {
    if (!data) return;
    const rows = [
      ...data.expenses.map((e) => ['Expense', formatDate(e.date), e.category, e.description || '', e.paymentMethod, String(e.amount)]),
      ...data.incomes.map((i) => ['Income', formatDate(i.date), i.source, i.description || '', '', String(i.amount)]),
    ];
    downloadCsvFile(
      `expense-report-${data.label.replace(/\s+/g, '-')}.csv`,
      ['Type', 'Date', 'Category/Source', 'Description', 'Payment Method', 'Amount'],
      rows
    );
  }

  function handleDownloadExcel() {
    if (!data) return;
    downloadExcelReport(`expense-report-${data.label.replace(/\s+/g, '-')}.xls`, data);
  }

  function handleDownloadPdf() {
    if (!data) return;
    downloadPdfReport(`expense-report-${data.label.replace(/\s+/g, '-')}.pdf`, data, formatCurrency);
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Reports</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Generate cash-flow, tax summaries, and downloadable CSV, Excel, and PDF reports
        </p>
      </div>

      <ReportFilterBar
        reportType={reportType}
        onReportTypeChange={setReportType}
        customStart={customStart}
        onCustomStartChange={setCustomStart}
        customEnd={customEnd}
        onCustomEndChange={setCustomEnd}
        onGenerate={loadReport}
      />

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-slate-400 text-sm">Generating report...</div>
      ) : data ? (
        <>
          <ReportSummaryCard
            data={data}
            onDownloadCsv={handleDownloadCsv}
            onDownloadExcel={handleDownloadExcel}
            onDownloadPdf={handleDownloadPdf}
            onPrint={() => window.print()}
          />

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Category-wise Expenses & Tax Summary</h3>
            <CategoryBreakdownList categories={data.categories} totalSpend={data.totalExpenses} />
            {data.highestExpense && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 rounded-lg mt-4">
                <BarChart3 className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span className="text-sm text-amber-800 dark:text-amber-200">
                  Highest expense: <strong>{data.highestExpense.category}</strong> at{' '}
                  {formatCurrency(data.highestExpense.total)}
                </span>
              </div>
            )}
          </div>

          <ReportTransactionsTable incomes={data.incomes} expenses={data.expenses} />
        </>
      ) : null}
    </div>
  );
}
