import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    phone: {
      type: String,
      required: true,
      unique: true,
      match: /^[6-9]\d{9}$/
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['farmer', 'buyer', 'admin'], default: 'farmer' },
    language: { type: String, enum: ['te', 'en'], default: 'te' },
    district: { type: String, trim: true },
    mandal: { type: String, trim: true },
    consentAt: { type: Date, required: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
