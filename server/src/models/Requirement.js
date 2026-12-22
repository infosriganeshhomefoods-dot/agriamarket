const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema(
  {
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Buyer', required: true },
    crop: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0.01 },
    price: { type: Number, required: true, min: 0.01 },
    qualityNotes: { type: String, trim: true },
    validTill: { type: Date, required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

requirementSchema.index({ crop: 1, status: 1, validTill: 1 });

module.exports = mongoose.model('Requirement', requirementSchema);
