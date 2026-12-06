import { useEffect, useState } from 'react';
import { Plus, Target, AlertCircle } from 'lucide-react';
import { goalService } from '../services/services';
import { formatCurrency } from '../utils/constants';
import GoalCard from '../components/goals/GoalCard';
import GoalFormModal from '../components/goals/GoalFormModal';
import GoalContributeModal from '../components/goals/GoalContributeModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const createEmptyForm = () => ({
  name: '',
  targetAmount: '',
  currentAmount: '0',
  targetDate: '',
  category: 'Safety Net',
  notes: '',
});

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [submitting, setSubmitting] = useState(false);

  const [contributeGoal, setContributeGoal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const { toast, show, dismiss } = useToast();

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await goalService.list();
      setGoals(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setForm(createEmptyForm());
    setEditId(null);
    setModalOpen(true);
  }

  function openEdit(goal) {
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      currentAmount: String(goal.currentAmount || 0),
      targetDate: goal.targetDate ? new Date(goal.targetDate).toISOString().slice(0, 10) : '',
      category: goal.category || 'General',
      notes: goal.notes || '',
    });
    setEditId(goal._id);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        targetAmount: Number(form.targetAmount),
        currentAmount: Number(form.currentAmount) || 0,
        targetDate: form.targetDate || null,
        category: form.category,
        notes: form.notes,
      };
      if (editId) {
        await goalService.update(editId, payload);
        show('Savings goal updated');
      } else {
        await goalService.create(payload);
        show('Savings goal created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to save goal', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleContribute(e) {
    e.preventDefault();
    if (!contributeGoal) return;
    setSubmitting(true);
    try {
      await goalService.contribute(contributeGoal._id, Number(contributeAmount));
      show('Funds added to savings goal!');
      setContributeGoal(null);
      setContributeAmount('');
      load();
    } catch (err) {
      show(err.response?.data?.message || 'Failed to add contribution', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    try {
      await goalService.remove(deleteId);
      setDeleteId(null);
      show('Savings goal deleted');
      load();
    } catch {
      show('Failed to delete goal', 'error');
    }
  }

  const totalSaved = goals.reduce((s, g) => s + (g.currentAmount || 0), 0);
  const totalTarget = goals.reduce((s, g) => s + (g.targetAmount || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Savings Goals</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {goals.length} goals · {formatCurrency(totalSaved)} saved of {formatCurrency(totalTarget)}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Goal
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-slate-400 text-sm">Loading savings goals...</div>
      ) : goals.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <EmptyState
            icon={Target}
            title="No savings goals yet"
            description="Create a target for an emergency fund, vacation, or major purchase."
            action={
              <button
                type="button"
                onClick={openAdd}
                className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              >
                Create First Goal
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((g) => (
            <GoalCard
              key={g._id}
              goal={g}
              onContribute={() => {
                setContributeGoal(g);
                setContributeAmount('');
              }}
              onEdit={() => openEdit(g)}
              onDelete={() => setDeleteId(g._id)}
            />
          ))}
        </div>
      )}

      <GoalFormModal
        open={modalOpen}
        editId={editId}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
        submitting={submitting}
      />

      <GoalContributeModal
        goal={contributeGoal}
        amount={contributeAmount}
        setAmount={setContributeAmount}
        onSubmit={handleContribute}
        onClose={() => setContributeGoal(null)}
        submitting={submitting}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Savings Goal"
        message="Are you sure you want to delete this savings goal?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
