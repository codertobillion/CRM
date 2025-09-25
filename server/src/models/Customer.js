import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String },
    email: { type: String },
    company: { type: String },
    notes: { type: String },
    leadStatus: { type: String, enum: ['Cold', 'Lukewarm', 'Hot', 'Express', 'Paid'], default: 'Cold', index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    followUpAt: { type: Date }
  },
  { timestamps: true }
);

export const Customer = mongoose.model('Customer', CustomerSchema);


