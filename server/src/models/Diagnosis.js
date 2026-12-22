const mongoose = require('mongoose');

const diagnosisSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: String, required: true, trim: true },
    imagePath: { type: String, select: false },
    label: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    causes: [
      {
        cause: { type: String, required: true },
        evidence: { type: String, required: true },
      },
    ],
    soilReportId: { type: mongoose.Schema.Types.ObjectId, ref: 'SoilReport' },
  },
  { timestamps: true }
);

diagnosisSchema.index({ farmerId: 1, createdAt: -1 });

module.exports = mongoose.model('Diagnosis', diagnosisSchema);
