import mongoose from 'mongoose';

const ExpenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  category: {
    type: String,
    required: true,
    enum: ['Food', 'Transportation', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Healthcare', 'Rent', 'Travel', 'Other'],
  },
  date: { type: Date, required: true, index: true },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'],
  },
  merchant: { type: String, default: '', trim: true, maxlength: 120 },
  taxAmount: { type: Number, default: 0, min: 0 },
  accountId: { type: String, default: '' },
  description: { type: String, default: '', trim: true, maxlength: 500 },
  tags: [{ type: String, trim: true, maxlength: 30 }],
  receiptNote: { type: String, default: '', trim: true, maxlength: 1000 },
  isSubscription: { type: Boolean, default: false },
  recurringId: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringTransaction', default: null },
  clientUpdatedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

ExpenseSchema.index({ userId: 1, date: -1 });

export default mongoose.model('Expense', ExpenseSchema);
