import { useEffect, useState } from 'react';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { recurringService } from '../services/services';
import RecurringTable from '../components/recurring/RecurringTable';
import RecurringFormModal from '../components/recurring/RecurringFormModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const createEmptyForm = () => ({
  type: 'expense',
  amount: '',
  categoryOrSource: 'Rent',
  paymentMethod: 'Bank Transfer',
  description: '',
  frequency: 'monthly',
  nextRunDate: new Date().toISOString().slice(0, 10),
});

export default function Recurring() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(createEmptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { toast, show, dismiss } = useToast();

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await recurringService.list();
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load recurring rules');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await recurringService.create({ ...form, amount: Number(form.amount) });
      setModalOpen(false);
      setForm(createEmptyForm());
      show('Recurring rule created');
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to save rule', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(item) {
    try {
      await recurringService.update(item._id, { active: !item.active });
      show(item.active ? 'Rule paused' : 'Rule resumed');
      load();
    } catch {
      show('Failed to update rule', 'error');
    }
  }

  async function handleProcessDue() {
    setProcessing(true);
    try {
      const res = await recurringService.processDue();
      if (res.processedCount > 0) {
        show(`Generated ${res.processedCount} transaction(s) (${res.createdExpenses} expenses, ${res.createdIncomes} income)`);
      } else {
        show('No recurring transactions are due right now', 'info');
      }
      load();
    } catch {
      show('Failed to process due recurring rules', 'error');
    } finally {
      setProcessing(false);
    }
  }

  async function handleDelete() {
    try {
      await recurringService.remove(deleteId);
      setDeleteId(null);
      show('Recurring rule deleted');
      load();
    } catch {
      show('Failed to delete rule', 'error');
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Recurring Transactions</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Automate scheduled salaries, rent, bills, and subscriptions
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={processing}
            onClick={handleProcessDue}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3.5 py-2 rounded-lg"
          >
            <RefreshCw className={`w-4 h-4 ${processing ? 'animate-spin' : ''}`} aria-hidden="true" />
            Process Due Now
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(createEmptyForm());
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Rule
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <RecurringTable
        items={items}
        loading={loading}
        onToggleActive={handleToggleActive}
        onDelete={setDeleteId}
        onAddClick={() => setModalOpen(true)}
      />

      <RecurringFormModal
        open={modalOpen}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
        submitting={submitting}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Recurring Rule"
        message="Are you sure you want to delete this recurring rule? Past transactions already created will remain."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
