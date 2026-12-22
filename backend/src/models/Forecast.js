const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema(
  {
    commodity: { type: String, required: true, trim: true },
    market: { type: String, required: true, trim: true },
    madeOn: { type: Date, required: true },
    days: [
      {
        date: { type: Date, required: true },
        low: { type: Number, required: true },
        mid: { type: Number, required: true },
        high: { type: Number, required: true },
      },
    ],
    modelName: { type: String, required: true },
    modelVersion: { type: String, required: true },
    metrics: {
      mae: { type: Number },
      rmse: { type: Number },
      coverage: { type: Number },
    },
    shock: { type: Boolean, default: false },
    reasons: [
      {
        feature: { type: String },
        effect: { type: Number },
      },
    ],
  },
  { timestamps: true }
);

forecastSchema.index({ commodity: 1, market: 1, madeOn: -1 });

module.exports = mongoose.model('Forecast', forecastSchema);
