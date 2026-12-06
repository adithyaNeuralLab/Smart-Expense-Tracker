import { useEffect, useState, useMemo } from 'react';
import { Plus, Trash2, Download, AlertCircle } from 'lucide-react';
import { incomeService } from '../services/services';
import { formatCurrency, formatDate } from '../utils/constants';
import { downloadCsvFile } from '../utils/csv';
import IncomeFilters from '../components/income/IncomeFilters';
import IncomeTable from '../components/income/IncomeTable';
import IncomeFormModal from '../components/income/IncomeFormModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const createEmptyForm = () => ({
  amount: '',
  source: 'Salary',
  date: new Date().toISOString().slice(0, 10),
  description: '',
});

export default function Income() {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');

  const { toast, show, dismiss } = useToast();

  async function loadIncomes() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (sourceFilter !== 'All') params.source = sourceFilter;
      const data = await incomeService.list(params);
      setIncomes(data);
      setSelectedIds([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load income records');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncomes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, sourceFilter]);

  function openAdd() {
    setForm(createEmptyForm());
    setEditId(null);
    setModalOpen(true);
  }

  function openEdit(income) {
    setForm({
      amount: String(income.amount),
      source: income.source,
      date: new Date(income.date).toISOString().slice(0, 10),
      description: income.description || '',
    });
    setEditId(income._id);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      show('Please enter a valid positive amount', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        amount: Number(form.amount),
        source: form.source,
        date: form.date,
        description: form.description,
      };
      if (editId) {
        await incomeService.update(editId, payload);
        show('Income updated successfully');
      } else {
        await incomeService.create(payload);
        show('Income added successfully');
      }
      setModalOpen(false);
      loadIncomes();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to save income', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    try {
      await incomeService.remove(deleteId);
      show('Income deleted successfully');
      setDeleteId(null);
      loadIncomes();
    } catch {
      show('Failed to delete income', 'error');
    }
  }

  async function handleBulkDelete() {
    try {
      const res = await incomeService.bulkDelete(selectedIds);
      show(`Deleted ${res.deletedCount} income record(s)`);
      setBulkConfirmOpen(false);
      loadIncomes();
    } catch {
      show('Failed to delete selected records', 'error');
    }
  }

  function handleExportCsv() {
    downloadCsvFile(
      `income-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Source', 'Description', 'Amount'],
      incomes.map((i) => [formatDate(i.date), i.source, i.description || '', String(i.amount)])
    );
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    if (incomes.length > 0 && incomes.every((i) => selectedIds.includes(i._id))) {
      setSelectedIds([]);
    } else {
      setSelectedIds(incomes.map((i) => i._id));
    }
  }

  const totalAmount = useMemo(() => incomes.reduce((s, i) => s + i.amount, 0), [incomes]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Income</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {incomes.length} records · {formatCurrency(totalAmount)} total
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setBulkConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete ({selectedIds.length})
            </button>
          )}
          {incomes.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3.5 py-2 rounded-lg"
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
            Add Income
          </button>
        </div>
      </div>

      <IncomeFilters
        search={search}
        onSearchChange={setSearch}
        sourceFilter={sourceFilter}
        onSourceChange={setSourceFilter}
      />

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <IncomeTable
        incomes={incomes}
        loading={loading}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onToggleSelectAll={toggleSelectAll}
        onEdit={openEdit}
        onDelete={setDeleteId}
        onAddClick={openAdd}
      />

      <IncomeFormModal
        open={modalOpen}
        editId={editId}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
        submitting={submitting}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Income"
        message="Are you sure you want to delete this income record?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <ConfirmDialog
        open={bulkConfirmOpen}
        title="Delete Selected Income"
        message={`Are you sure you want to delete ${selectedIds.length} selected income record(s)?`}
        confirmLabel="Delete All"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkConfirmOpen(false)}
      />
    </div>
  );
}
