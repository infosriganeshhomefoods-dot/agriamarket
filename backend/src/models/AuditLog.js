const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true },
    target: { type: String, required: true, trim: true },
    ip: { type: String, trim: true },
    at: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true }
);

auditLogSchema.index({ actor: 1, at: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
