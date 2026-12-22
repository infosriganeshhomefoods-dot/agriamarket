const mongoose = require('mongoose');

const readingSchema = new mongoose.Schema(
  {
    deviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    at: { type: Date, default: Date.now, required: true },
    moisture: { type: Number, required: true, min: 0, max: 100 },
    temp: { type: Number, required: true, min: -10, max: 70 },
    humidity: { type: Number, required: true, min: 0, max: 100 },
    ph: { type: Number, min: 0, max: 14 },
  },
  { timestamps: true }
);

readingSchema.index({ deviceId: 1, at: -1 });

module.exports = mongoose.model('Reading', readingSchema);
