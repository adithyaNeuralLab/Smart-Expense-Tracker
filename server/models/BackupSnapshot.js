import mongoose from 'mongoose';

const BackupSnapshotSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  label: { type: String, required: true, trim: true, maxlength: 100 },
  source: { type: String, default: 'manual', enum: ['manual', 'auto-sync', 'pre-restore'] },
  checksum: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('BackupSnapshot', BackupSnapshotSchema);
