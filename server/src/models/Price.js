import mongoose from 'mongoose';

const priceSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, trim: true },
    market: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true },
    variety: { type: String, default: 'Other', trim: true },
    minPrice: { type: Number, min: 0.01 },
    maxPrice: { type: Number, min: 0.01 },
    modalPrice: { type: Number, required: true, min: 0.01 },
    arrivals: { type: Number, min: 0, default: 0 },
    source: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

priceSchema.index({ market: 1, commodity: 1, variety: 1, date: 1 }, { unique: true });

export default mongoose.model('Price', priceSchema);
