import mongoose from 'mongoose';

const SessionLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sessionId: { type: String, required: true },
  device: { type: String, default: 'Web Browser', maxlength: 200 },
  ip: { type: String, default: '127.0.0.1', maxlength: 64 },
  status: { type: String, default: 'success', enum: ['success', 'failed', 'revoked'] },
  active: { type: Boolean, default: true },
  lastActiveAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('SessionLog', SessionLogSchema);
