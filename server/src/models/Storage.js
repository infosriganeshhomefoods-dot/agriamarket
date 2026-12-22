const mongoose = require('mongoose');

const storageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['cold', 'warehouse', 'other'], required: true },
    geo: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    district: { type: String, required: true, trim: true },
    contact: { type: String, trim: true },
    capacity: { type: Number, min: 0 },
    sourceUrl: { type: String, required: true, trim: true },
    verifiedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

storageSchema.index({ geo: '2dsphere' });

module.exports = mongoose.model('Storage', storageSchema);
