const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    market: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true },
    rawCommodity: { type: String, trim: true },
    variety: { type: String, default: 'Standard', trim: true },
    grade: { type: String, default: 'FAQ', trim: true },
    minPrice: { type: Number, required: true, min: 0.01 },
    maxPrice: { type: Number, required: true, min: 0.01 },
    modalPrice: { type: Number, required: true, min: 0.01 },
    priceUnit: { type: String, default: 'INR/quintal', trim: true },
    arrivals: { type: Number, default: null, min: 0 },
    source: { type: String, required: true, trim: true },
    sourceResourceId: { type: String, trim: true },
    classification: {
      type: String,
      enum: ['OFFICIAL_API', 'OFFICIAL_CSV', 'DEMO', 'UNVERIFIED_SECONDARY'],
      default: 'DEMO',
    },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

priceSchema.index({ market: 1, commodity: 1, variety: 1, grade: 1, date: 1 }, { unique: true });
priceSchema.index({ classification: 1, commodity: 1, date: -1 });

module.exports = mongoose.model('Price', priceSchema);
