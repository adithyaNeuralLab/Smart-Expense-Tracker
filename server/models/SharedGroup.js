import mongoose from 'mongoose';

const SharedGroupSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  sharedBudget: { type: Number, default: 0, min: 0 },
  members: [
    {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      email: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
      role: { type: String, default: 'member', enum: ['owner', 'editor', 'member', 'viewer'] },
    },
  ],
  expenses: [
    {
      _id: { type: String, required: true },
      description: { type: String, required: true, trim: true, maxlength: 200 },
      amount: { type: Number, required: true, min: 0.01 },
      paidBy: { type: String, required: true, trim: true },
      splitAmong: [{ type: String }],
      date: { type: Date, default: Date.now },
      settled: { type: Boolean, default: false },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('SharedGroup', SharedGroupSchema);
