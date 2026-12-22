import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true, trim: true },
    target: { type: String, required: true, trim: true },
    ip: { type: String, trim: true },
    at: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

export default mongoose.model('AuditLog', auditLogSchema);
