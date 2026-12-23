const mongoose = require('mongoose');

const priceAlertSchema = new mongoose.Schema(
  {
    state: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true, lowercase: true },
    targetPrice: { type: Number, required: true, min: 1 },
    direction: { type: String, enum: ['above', 'below'], default: 'above' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

priceAlertSchema.index({ commodity: 1, state: 1, active: 1 });

module.exports = mongoose.model('PriceAlert', priceAlertSchema);
