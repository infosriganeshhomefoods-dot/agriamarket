const mongoose = require('mongoose');

const soilReportSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    testDate: { type: Date, required: true },
    values: {
      n: { type: Number, min: 0 },
      p: { type: Number, min: 0 },
      k: { type: Number, min: 0 },
      s: { type: Number, min: 0 },
      zn: { type: Number, min: 0 },
      fe: { type: Number, min: 0 },
      cu: { type: Number, min: 0 },
      mn: { type: Number, min: 0 },
      b: { type: Number, min: 0 },
      ph: { type: Number, min: 0, max: 14 },
      ec: { type: Number, min: 0 },
      oc: { type: Number, min: 0 },
    },
    units: { type: Map, of: String },
    confirmed: { type: Boolean, default: false },
    lastFertiliserDate: { type: Date },
    irrigationPerWeek: { type: Number, min: 0 },
    filePath: { type: String, select: false },
  },
  { timestamps: true }
);

soilReportSchema.index({ farmerId: 1, testDate: -1 });

module.exports = mongoose.model('SoilReport', soilReportSchema);
