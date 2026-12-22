import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Buyer', required: true },
    requirementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Requirement' },
    price: { type: Number, required: true, min: 0.01 },
    quantity: { type: Number, required: true, min: 0.01 },
    status: {
      type: String,
      enum: ['sent', 'countered', 'accepted', 'rejected', 'expired'],
      default: 'sent'
    },
    history: [
      {
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        action: { type: String, required: true },
        price: { type: Number },
        at: { type: Date, default: Date.now }
      }
    ],
    delivery: { type: String, enum: ['pending', 'delivered'], default: 'pending' },
    payment: { type: String, enum: ['pending', 'paid'], default: 'pending' }
  },
  { timestamps: true }
);

export default mongoose.model('Offer', offerSchema);
