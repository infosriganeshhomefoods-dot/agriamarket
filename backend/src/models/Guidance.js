const mongoose = require('mongoose');

const guidanceSchema = new mongoose.Schema(
  {
    crop: { type: String, required: true, unique: true, trim: true },
    harvestSigns: {
      te: { type: String, required: true },
      en: { type: String, required: true },
    },
    preservation: {
      te: { type: String, required: true },
      en: { type: String, required: true },
    },
    storageTemp: { type: String, trim: true },
    moisture: { type: String, trim: true },
    source: { type: String, required: true, trim: true },
    reviewedBy: { type: String, trim: true },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Guidance', guidanceSchema);
