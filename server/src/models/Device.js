import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    keyHash: { type: String, required: true, select: false },
    active: { type: Boolean, default: true },
    lastSeenAt: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model('Device', deviceSchema);
