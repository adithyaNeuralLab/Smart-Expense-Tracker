import mongoose from 'mongoose';

const NetWorthItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  kind: { type: String, required: true, enum: ['asset', 'liability'] },
  category: {
    type: String,
    required: true,
    enum: ['Bank', 'Savings', 'Investments', 'Property', 'Cash', 'Loan', 'Credit Card', 'Other'],
  },
  value: { type: Number, required: true, min: 0 },
  notes: { type: String, default: '', trim: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('NetWorthItem', NetWorthItemSchema);
