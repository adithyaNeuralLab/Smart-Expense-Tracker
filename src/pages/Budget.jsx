import { useEffect, useState } from 'react';
import { Plus, Copy, PiggyBank, AlertCircle } from 'lucide-react';
import { budgetService, analyticsService } from '../services/services';
import { monthName, currentMonth, currentYear } from '../utils/constants';
import BudgetOverviewCard from '../components/budget/BudgetOverviewCard';
import BudgetCategoryCard from '../components/budget/BudgetCategoryCard';
import BudgetFormModal from '../components/budget/BudgetFormModal';
import BudgetBarChart from '../components/charts/BudgetBarChart';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

export default function Budget() {
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [budgets, setBudgets] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    category: 'Food',
    amount: '',
    month: currentMonth(),
    year: currentYear(),
  });

  const { toast, show, dismiss } = useToast();

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [b, c] = await Promise.all([
        budgetService.list({ month, year }),
        analyticsService.budgetComparison({ month, year }),
      ]);
      setBudgets(b);
      setComparison(c);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load budget data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  function openAdd() {
    setForm({ category: 'Food', amount: '', month, year });
    setEditId(null);
    setModalOpen(true);
  }

  function openEdit(b) {
    if (!b) return;
    setForm({ category: b.category, amount: String(b.amount), month: b.month, year: b.year });
    setEditId(b._id);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      show('Please enter a valid positive budget amount', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        category: form.category,
        amount: Number(form.amount),
        month: Number(form.month),
        year: Number(form.year),
      };
      if (editId) {
        await budgetService.update(editId, payload);
        show('Budget updated successfully');
      } else {
        await budgetService.create(payload);
        show('Budget saved successfully');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to save budget', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyPrevious() {
    try {
      const res = await budgetService.copyPrevious({ month, year });
      show(res.message || 'Copied previous month budgets');
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Could not copy previous budgets', 'error');
    }
  }

  async function handleDelete() {
    try {
      await budgetService.remove(deleteId);
      show('Budget deleted successfully');
      setDeleteId(null);
      load();
    } catch {
      show('Failed to delete budget', 'error');
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Budget</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {monthName(month - 1)} {year} category spending limits
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Budget month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <option key={i} value={i + 1}>{monthName(i)}</option>
            ))}
          </select>
          <input
            aria-label="Budget year"
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || currentYear())}
            className="w-24 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg text-sm"
          />
          <button
            type="button"
            onClick={handleCopyPrevious}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            Copy Previous
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Set Budget
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {comparison.length > 0 && (
        <>
          <BudgetOverviewCard comparison={comparison} />
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Budget vs Actual Comparison</h2>
            <BudgetBarChart data={comparison} />
          </div>
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="md:col-span-2 text-center py-10 text-slate-400 text-sm">Loading budgets...</div>
        ) : comparison.length === 0 ? (
          <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <EmptyState
              icon={PiggyBank}
              title={`No budgets set for ${monthName(month - 1)} ${year}`}
              description="Set category spending limits or copy budgets from last month."
              action={
                <button
                  type="button"
                  onClick={openAdd}
                  className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                >
                  Set Budget
                </button>
              }
            />
          </div>
        ) : (
          comparison.map((c) => {
            const matching = budgets.find((b) => b.category === c.category);
            return (
              <BudgetCategoryCard
                key={c.category}
                item={c}
                onEdit={() => openEdit(matching)}
                onDelete={() => setDeleteId(matching?._id)}
              />
            );
          })
        )}
      </div>

      <BudgetFormModal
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
        title="Delete Budget"
        message="Are you sure you want to delete this budget?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
