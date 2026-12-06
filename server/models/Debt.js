import mongoose from 'mongoose';

const DebtSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  type: {
    type: String,
    required: true,
    enum: ['Home Loan', 'Car Loan', 'Personal Loan', 'Education Loan', 'Credit Card', 'Other'],
  },
  principal: { type: Number, required: true, min: 1 },
  remainingBalance: { type: Number, required: true, min: 0 },
  interestRate: { type: Number, default: 0, min: 0, max: 100 },
  emiAmount: { type: Number, default: 0, min: 0 },
  minimumPayment: { type: Number, default: 0, min: 0 },
  dueDay: { type: Number, default: 5, min: 1, max: 31 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Debt', DebtSchema);
