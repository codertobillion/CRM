import mongoose from 'mongoose';

const MessageTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: { type: String, enum: ['followup', 'thankyou', 'offer'], required: true }
  },
  { timestamps: true }
);

export const MessageTemplate = mongoose.model('MessageTemplate', MessageTemplateSchema);


