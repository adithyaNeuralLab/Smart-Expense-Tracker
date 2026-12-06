import { useEffect, useState, useMemo } from 'react';
import { Plus, Upload, Download, Trash2, AlertCircle, ScanLine, FileSpreadsheet } from 'lucide-react';
import { expenseService } from '../services/services';
import { formatCurrency, formatDate } from '../utils/constants';
import { downloadCsvFile } from '../utils/csv';
import { enqueueOfflineOperation } from '../utils/offlineQueue';
import ExpenseFilters from '../components/expenses/ExpenseFilters';
import ExpenseTable from '../components/expenses/ExpenseTable';
import ExpenseFormModal from '../components/expenses/ExpenseFormModal';
import ExpenseImportModal from '../components/expenses/ExpenseImportModal';
import ReceiptScannerModal from '../components/expenses/ReceiptScannerModal';
import StatementImportModal from '../components/expenses/StatementImportModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const createEmptyForm = () => ({
  amount: '',
  category: 'Food',
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: 'UPI',
  merchant: '',
  taxAmount: '',
  isSubscription: false,
  description: '',
});

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [statementOpen, setStatementOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const { toast, show, dismiss } = useToast();

  async function loadExpenses() {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy, sortOrder };
      if (search) params.search = search;
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (paymentFilter !== 'All') params.paymentMethod = paymentFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await expenseService.list(params);
      setExpenses(data);
      setSelectedIds([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryFilter, paymentFilter, startDate, endDate, sortBy, sortOrder]);

  function openAdd() {
    setForm(createEmptyForm());
    setEditId(null);
    setModalOpen(true);
  }

  function openEdit(expense) {
    setForm({
      amount: String(expense.amount),
      category: expense.category,
      date: new Date(expense.date).toISOString().slice(0, 10),
      paymentMethod: expense.paymentMethod,
      merchant: expense.merchant || '',
      taxAmount: expense.taxAmount ? String(expense.taxAmount) : '',
      isSubscription: Boolean(expense.isSubscription),
      description: expense.description || '',
    });
    setEditId(expense._id);
    setModalOpen(true);
  }

  async function saveExpensePayload(payload) {
    if (!navigator.onLine && !editId) {
      enqueueOfflineOperation('expense', 'create', payload);
      show('Offline: Expense queued and will auto-sync when connected', 'info');
      setModalOpen(false);
      setScannerOpen(false);
      return;
    }

    try {
      if (editId) {
        await expenseService.update(editId, payload);
        show('Expense updated successfully');
      } else {
        await expenseService.create(payload);
        show('Expense added successfully');
      }
      setModalOpen(false);
      setScannerOpen(false);
      loadExpenses();
    } catch (err) {
      if (!err.response && !editId) {
        enqueueOfflineOperation('expense', 'create', payload);
        show('Server unreachable: Expense saved offline for sync', 'info');
        setModalOpen(false);
        return;
      }
      show(err.response?.data?.message || 'Failed to save expense', 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      show('Please enter a valid positive amount', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await saveExpensePayload({
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        paymentMethod: form.paymentMethod,
        merchant: form.merchant,
        taxAmount: Number(form.taxAmount) || 0,
        isSubscription: Boolean(form.isSubscription),
        description: form.description,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    try {
      await expenseService.remove(deleteId);
      show('Expense deleted successfully');
      setDeleteId(null);
      loadExpenses();
    } catch {
      show('Failed to delete expense', 'error');
    }
  }

  async function handleBulkDelete() {
    try {
      const res = await expenseService.bulkDelete(selectedIds);
      show(`Deleted ${res.deletedCount} expense(s)`);
      setBulkConfirmOpen(false);
      loadExpenses();
    } catch {
      show('Failed to delete selected expenses', 'error');
    }
  }

  async function handleImport(file) {
    try {
      const res = await expenseService.importCsv(file);
      show(`Imported ${res.importedCount} expense(s)${res.skippedCount ? ` (${res.skippedCount} skipped)` : ''}`);
      setImportOpen(false);
      loadExpenses();
    } catch (err) {
      show(err.response?.data?.message || 'CSV import failed', 'error');
    }
  }

  function handleExportCsv() {
    downloadCsvFile(
      `expenses-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Category', 'Merchant', 'Description', 'Payment Method', 'Tax', 'Amount'],
      expenses.map((e) => [
        formatDate(e.date),
        e.category,
        e.merchant || '',
        e.description || '',
        e.paymentMethod,
        String(e.taxAmount || 0),
        String(e.amount),
      ])
    );
  }

  function toggleSort(field) {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    if (expenses.length > 0 && expenses.every((e) => selectedIds.includes(e._id))) {
      setSelectedIds([]);
    } else {
      setSelectedIds(expenses.map((e) => e._id));
    }
  }

  function resetFilters() {
    setSearch('');
    setCategoryFilter('All');
    setPaymentFilter('All');
    setStartDate('');
    setEndDate('');
  }

  const totalAmount = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {expenses.length} transactions · {formatCurrency(totalAmount)} total
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setBulkConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete ({selectedIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-2 rounded-lg"
          >
            <ScanLine className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Scan Receipt
          </button>
          <button
            type="button"
            onClick={() => setStatementOpen(true)}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-2 rounded-lg"
          >
            <FileSpreadsheet className="w-4 h-4 text-blue-600" aria-hidden="true" />
            Bank Statement
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-2 rounded-lg"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            CSV
          </button>
          {expenses.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-2 rounded-lg"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export
            </button>
          )}
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Expense
          </button>
        </div>
      </div>

      <ExpenseFilters
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        paymentFilter={paymentFilter}
        onPaymentChange={setPaymentFilter}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        onReset={resetFilters}
      />

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <ExpenseTable
        expenses={expenses}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={toggleSort}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onToggleSelectAll={toggleSelectAll}
        onEdit={openEdit}
        onDelete={setDeleteId}
        onAddClick={openAdd}
      />

      <ExpenseFormModal
        open={modalOpen}
        editId={editId}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
        submitting={submitting}
      />

      <ExpenseImportModal open={importOpen} onClose={() => setImportOpen(false)} onImport={handleImport} />

      <ReceiptScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onSaveExpense={saveExpensePayload}
      />

      <StatementImportModal
        open={statementOpen}
        onClose={() => setStatementOpen(false)}
        onImported={(res) => {
          setStatementOpen(false);
          show(`Imported ${res.importedExpenses} expense(s) and ${res.importedIncomes} income(s)`);
          loadExpenses();
        }}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <ConfirmDialog
        open={bulkConfirmOpen}
        title="Delete Selected Expenses"
        message={`Are you sure you want to delete ${selectedIds.length} selected expense(s)? This cannot be undone.`}
        confirmLabel="Delete All"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkConfirmOpen(false)}
      />
    </div>
  );
}
