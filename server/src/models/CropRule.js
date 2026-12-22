const mongoose = require('mongoose');

const cropRuleSchema = new mongoose.Schema(
  {
    crop: { type: String, required: true, trim: true },
    parameter: { type: String, required: true, trim: true },
    low: { type: Number, required: true },
    high: { type: Number, required: true },
    unit: { type: String, required: true, trim: true },
    source: { type: String, required: true, trim: true },
    reviewedBy: { type: String, trim: true },
  },
  { timestamps: true }
);

cropRuleSchema.index({ crop: 1, parameter: 1 }, { unique: true });

module.exports = mongoose.model('CropRule', cropRuleSchema);
