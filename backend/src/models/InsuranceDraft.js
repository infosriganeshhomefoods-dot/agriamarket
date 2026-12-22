const mongoose = require('mongoose');

const insuranceDraftSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: String, required: true, trim: true },
    season: { type: String, enum: ['kharif', 'rabi', 'annual'], required: true },
    year: { type: Number, required: true, min: 2020, max: 2100 },
    surveyNumber: { type: String, required: true, trim: true },
    areaAcres: { type: Number, required: true, min: 0.01 },
    village: { type: String, required: true, trim: true },
    sowingDate: { type: Date, required: true },
    status: { type: String, enum: ['draft', 'ready', 'redirected'], default: 'draft' },
  },
  { timestamps: true }
);

insuranceDraftSchema.index({ farmerId: 1, createdAt: -1 });

module.exports = mongoose.model('InsuranceDraft', insuranceDraftSchema);
