import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Customer } from '../models/Customer.js';

export const customersRouter = Router();

// List customers with filters
customersRouter.get('/', requireAuth, async (req, res) => {
  const { status, q, assignedTo, limit = 50, page = 1 } = req.query;
  const filter = {};
  if (status) filter.leadStatus = status;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (q) filter.$or = [
    { name: new RegExp(q, 'i') },
    { email: new RegExp(q, 'i') },
    { phone: new RegExp(q, 'i') },
    { company: new RegExp(q, 'i') }
  ];
  const items = await Customer.find(filter).populate('assignedTo', 'name email').sort({ updatedAt: -1 }).limit(Number(limit)).skip((Number(page) - 1) * Number(limit));
  const total = await Customer.countDocuments(filter);
  res.json({ items, total });
});

// Create
customersRouter.post('/', requireAuth, async (req, res) => {
  const customer = await Customer.create(req.body);
  res.status(201).json(customer);
});

// Update
customersRouter.put('/:id', requireAuth, async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(customer);
});

// Delete
customersRouter.delete('/:id', requireAuth, async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});


