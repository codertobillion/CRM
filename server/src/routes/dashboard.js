import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Customer } from '../models/Customer.js';
import { User } from '../models/User.js';

export const dashboardRouter = Router();

dashboardRouter.get('/admin', requireAuth, async (req, res) => {
  // Totals by category
  const byStatus = await Customer.aggregate([
    { $group: { _id: '$leadStatus', count: { $sum: 1 } } }
  ]);

  // Leads per rep
  const perRep = await Customer.aggregate([
    { $match: { assignedTo: { $ne: null } } },
    { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $project: { _id: 0, userId: '$user._id', name: '$user.name', email: '$user.email', count: 1 } }
  ]);

  // Simple conversion: Express considered high-intent
  const expressCount = await Customer.countDocuments({ leadStatus: 'Express' });
  const total = await Customer.estimatedDocumentCount();

  res.json({ byStatus, perRep, conversion: { express: expressCount, total } });
});

dashboardRouter.get('/rep', requireAuth, async (req, res) => {
  const myId = req.user.id;
  const myLeads = await Customer.find({ assignedTo: myId }).sort({ updatedAt: -1 }).limit(100);
  const pendingFollowUps = await Customer.find({ assignedTo: myId, followUpAt: { $gt: new Date() } }).sort({ followUpAt: 1 }).limit(100);
  res.json({ myLeads, pendingFollowUps });
});


