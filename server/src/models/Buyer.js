import mongoose from 'mongoose';

const buyerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    company: { type: String, required: true, trim: true },
    licenceRef: { type: String, trim: true },
    gstin: { type: String, trim: true },
    contactName: { type: String, trim: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }
    },
    cropsWanted: [{ type: String, trim: true }],
    verified: { type: Boolean, default: false, index: true },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
    rejectionReason: { type: String, trim: true }
  },
  { timestamps: true }
);

buyerSchema.index({ location: '2dsphere' });

export default mongoose.model('Buyer', buyerSchema);
