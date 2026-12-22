import mongoose from 'mongoose';

const guidanceSchema = new mongoose.Schema(
  {
    crop: { type: String, required: true, unique: true, trim: true },
    harvestSigns: {
      te: { type: String, trim: true },
      en: { type: String, trim: true }
    },
    preservation: {
      te: { type: String, trim: true },
      en: { type: String, trim: true }
    },
    storageTemp: { type: String, trim: true },
    moisture: { type: String, trim: true },
    source: { type: String, required: true, trim: true },
    reviewedBy: { type: String, trim: true },
    published: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model('Guidance', guidanceSchema);
