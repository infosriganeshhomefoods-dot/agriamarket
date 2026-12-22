const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    keyHash: { type: String, required: true, select: false },
    active: { type: Boolean, default: true },
    lastSeenAt: { type: Date },
  },
  { timestamps: true }
);

deviceSchema.index({ ownerId: 1, active: 1 });

module.exports = mongoose.model('Device', deviceSchema);
