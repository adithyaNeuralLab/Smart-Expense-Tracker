import mongoose from 'mongoose';

const AccountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  type: {
    type: String,
    required: true,
    enum: ['Cash', 'Bank', 'Savings', 'Credit Card', 'Digital Wallet'],
  },
  balance: { type: Number, default: 0 },
  institution: { type: String, default: '', trim: true, maxlength: 80 },
  lastFour: { type: String, default: '', trim: true, maxlength: 4 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Account', AccountSchema);
