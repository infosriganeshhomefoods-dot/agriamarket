const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: String, required: true, trim: true },
    variety: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 0.01 },
    expectedPrice: { type: Number, required: true, min: 0.01 },
    harvestDate: { type: Date },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    status: { type: String, enum: ['open', 'reserved', 'sold', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

listingSchema.index({ farmerId: 1, status: 1 });
listingSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Listing', listingSchema);
