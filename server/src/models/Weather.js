import mongoose from 'mongoose';

const weatherSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    district: { type: String, required: true, trim: true },
    rainfallMm: { type: Number, min: 0, default: 0 },
    tempMin: { type: Number },
    tempMax: { type: Number },
    source: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

weatherSchema.index({ district: 1, date: 1 }, { unique: true });

export default mongoose.model('Weather', weatherSchema);
