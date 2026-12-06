import mongoose from 'mongoose';

const RecurringTransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true, enum: ['expense', 'income'] },
  amount: { type: Number, required: true, min: 0.01 },
  categoryOrSource: { type: String, required: true, trim: true },
  paymentMethod: {
    type: String,
    default: 'UPI',
    enum: ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'],
  },
  description: { type: String, default: '', trim: true, maxlength: 500 },
  frequency: { type: String, required: true, enum: ['daily', 'weekly', 'monthly', 'yearly'] },
  nextRunDate: { type: Date, required: true },
  active: { type: Boolean, default: true },
  lastProcessedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

RecurringTransactionSchema.index({ userId: 1, active: 1, nextRunDate: 1 });

export default mongoose.model('RecurringTransaction', RecurringTransactionSchema);
