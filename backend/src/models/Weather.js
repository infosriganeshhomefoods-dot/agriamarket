const mongoose = require('mongoose');

const weatherSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    district: { type: String, required: true, trim: true },
    rainfallMm: { type: Number, default: 0, min: 0 },
    tempMin: { type: Number },
    tempMax: { type: Number },
    source: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

weatherSchema.index({ district: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Weather', weatherSchema);
