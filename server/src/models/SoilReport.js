import mongoose from 'mongoose';

const soilReportSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    testDate: { type: Date, required: true },
    values: {
      n: Number,
      p: Number,
      k: Number,
      s: Number,
      zn: Number,
      fe: Number,
      cu: Number,
      mn: Number,
      b: Number,
      ph: Number,
      ec: Number,
      oc: Number
    },
    units: { type: Map, of: String },
    confirmed: { type: Boolean, default: false },
    lastFertiliserDate: { type: Date },
    irrigationPerWeek: { type: Number, min: 0 },
    filePath: { type: String, select: false }
  },
  { timestamps: true }
);

export default mongoose.model('SoilReport', soilReportSchema);
