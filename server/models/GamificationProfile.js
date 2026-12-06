import mongoose from 'mongoose';

const GamificationProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  points: { type: Number, default: 0 },
  activeChallenges: [
    {
      _id: { type: String, required: true },
      title: { type: String, required: true },
      targetDays: { type: Number, default: 7 },
      completedDays: { type: Number, default: 0 },
      type: { type: String, default: 'no-spend' },
      status: { type: String, default: 'active', enum: ['active', 'completed'] },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('GamificationProfile', GamificationProfileSchema);
