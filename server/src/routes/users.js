import { Router } from 'express';
import bcrypt from 'bcrypt';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { User } from '../models/User.js';

export const usersRouter = Router();

// Admin: list users
usersRouter.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  const users = await User.find({}, '-passwordHash');
  res.json(users);
});

// Admin: create user
usersRouter.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'Email already exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

// Admin: deactivate user
usersRouter.patch('/:id/deactivate', requireAuth, requireRole('admin'), async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ ok: true });
});


