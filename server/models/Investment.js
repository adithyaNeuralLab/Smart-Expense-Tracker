import mongoose from 'mongoose';

const InvestmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  assetType: {
    type: String,
    required: true,
    enum: ['Stocks', 'Mutual Funds', 'Fixed Deposit', 'Gold', 'Bonds', 'Other'],
  },
  investedAmount: { type: Number, required: true, min: 1 },
  currentValue: { type: Number, required: true, min: 0 },
  units: { type: Number, default: 1, min: 0 },
  purchaseDate: { type: Date, default: Date.now },
  notes: { type: String, default: '', trim: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Investment', InvestmentSchema);
