import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Payment } from '../models/Payment.js';
import { generateUpiQr } from '../services/payments.js';

export const paymentsRouter = Router();

paymentsRouter.get('/:customerId', requireAuth, async (req, res) => {
  const items = await Payment.find({ customer: req.params.customerId }).sort({ createdAt: -1 });
  res.json(items);
});

paymentsRouter.post('/:customerId/qr', requireAuth, async (req, res) => {
  const { amount, note } = req.body;
  const qr = await generateUpiQr({ amount, note });
  res.json({ qr });
});

paymentsRouter.post('/:customerId/mark-paid', requireAuth, async (req, res) => {
  const { amount, method = 'upi', reference } = req.body;
  const item = await Payment.create({ customer: req.params.customerId, amount, method, status: 'paid', reference });
  res.status(201).json(item);
});


