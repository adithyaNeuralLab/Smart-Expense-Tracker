import mongoose from 'mongoose';

const SavingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  targetAmount: { type: Number, required: true, min: 1 },
  currentAmount: { type: Number, default: 0, min: 0 },
  targetDate: { type: Date, default: null },
  category: { type: String, default: 'General', trim: true, maxlength: 50 },
  notes: { type: String, default: '', trim: true, maxlength: 300 },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

SavingsGoalSchema.index({ userId: 1, completed: 1 });

export default mongoose.model('SavingsGoal', SavingsGoalSchema);
