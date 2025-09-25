import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    method: { type: String, enum: ['upi', 'card', 'cash', 'other'], default: 'upi' },
    reference: { type: String }
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', PaymentSchema);


