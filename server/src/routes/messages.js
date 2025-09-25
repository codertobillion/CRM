import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { MessageTemplate } from '../models/MessageTemplate.js';
import { sendWhatsAppMessage, sendSmsMessage } from '../services/messaging.js';

export const messagesRouter = Router();

// Templates CRUD
messagesRouter.get('/templates', requireAuth, async (req, res) => {
  const items = await MessageTemplate.find().sort({ updatedAt: -1 });
  res.json(items);
});

messagesRouter.post('/templates', requireAuth, async (req, res) => {
  const item = await MessageTemplate.create(req.body);
  res.status(201).json(item);
});

messagesRouter.put('/templates/:id', requireAuth, async (req, res) => {
  const item = await MessageTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

messagesRouter.delete('/templates/:id', requireAuth, async (req, res) => {
  await MessageTemplate.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Send message (placeholder integrations)
messagesRouter.post('/send', requireAuth, async (req, res) => {
  const { channel, to, body } = req.body;
  if (channel === 'whatsapp') {
    const result = await sendWhatsAppMessage({ to, body });
    return res.json({ ok: true, result });
  }
  if (channel === 'sms') {
    const result = await sendSmsMessage({ to, body });
    return res.json({ ok: true, result });
  }
  res.status(400).json({ error: 'Unsupported channel' });
});


