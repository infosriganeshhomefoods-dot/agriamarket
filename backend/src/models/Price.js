const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    arrivalDate: { type: Date },
    state: { type: String, required: true, trim: true },
    originalState: { type: String, trim: true },
    district: { type: String, required: true, trim: true },
    market: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true },
    normalizedCommodity: { type: String, trim: true },
    rawCommodity: { type: String, trim: true },
    variety: { type: String, default: 'Standard', trim: true },
    grade: { type: String, default: 'FAQ', trim: true },
    minPrice: { type: Number, required: true, min: 0.01 },
    maxPrice: { type: Number, required: true, min: 0.01 },
    modalPrice: { type: Number, required: true, min: 0.01 },
    priceUnit: { type: String, default: 'INR/quintal', trim: true },
    arrivals: { type: Number, default: null, min: 0 },
    arrivalQuantity: { type: Number, default: null, min: 0 },
    arrivalUnit: { type: String, default: null, trim: true },
    source: { type: String, required: true, trim: true },
    sourceName: { type: String, trim: true },
    sourceResourceId: { type: String, trim: true },
    sourceRecordId: { type: String, trim: true },
    originalSourceDate: { type: String, trim: true },
    classification: {
      type: String,
      enum: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API', 'COMMUNITY_HISTORICAL', 'DEMO', 'UNVERIFIED_SECONDARY'],
      default: 'DEMO',
    },
    sourceClassification: {
      type: String,
      enum: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API', 'COMMUNITY_HISTORICAL', 'DEMO', 'UNVERIFIED_SECONDARY'],
      default: 'DEMO',
    },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

priceSchema.index({ market: 1, commodity: 1, variety: 1, grade: 1, date: 1 }, { unique: true });
priceSchema.index({ classification: 1, commodity: 1, date: -1 });
priceSchema.index({ state: 1, district: 1, normalizedCommodity: 1, date: -1 });
priceSchema.index({ district: 1, normalizedCommodity: 1, date: -1 });

module.exports = mongoose.model('Price', priceSchema);
