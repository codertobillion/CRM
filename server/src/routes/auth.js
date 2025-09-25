import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { OAuth2Client } from 'google-auth-library';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, isActive: true });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id, role: user.role, email: user.email, name: user.name }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
});

// Google login: verify ID token and issue our JWT
authRouter.post('/google', async (req, res) => {
  const { idToken } = req.body;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(500).json({ error: 'Missing GOOGLE_CLIENT_ID' });
  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken, audience: clientId });
    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name || email;
    if (!email) return res.status(400).json({ error: 'No email on Google account' });
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, passwordHash: await bcrypt.hash(Math.random().toString(36), 10), role: 'rep' });
    }
    if (!user.isActive) return res.status(403).json({ error: 'User inactive' });
    const token = jwt.sign({ id: user._id, role: user.role, email: user.email, name: user.name }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
  } catch (e) {
    res.status(401).json({ error: 'Google token invalid' });
  }
});

