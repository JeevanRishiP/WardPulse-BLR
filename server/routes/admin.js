import express from 'express';
import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/admin/stats
 * Protected (admin). Aggregated counts by status/category/ward + users + officials.
 */
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const totalIssues = await Issue.countDocuments();

    const byStatus = await Issue.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byCategory = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const byWard = await Issue.aggregate([
      { $group: { _id: '$ward', count: { $sum: 1 } } },
    ]);

    const totalUsers = await User.countDocuments();
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    const officials = await User.find({ role: 'official' })
      .select('-passwordHash')
      .sort({ name: 1 });

    return res.json({
      totalIssues,
      byStatus,
      byCategory,
      byWard,
      totalUsers,
      users,
      officials,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * PATCH /api/admin/users/:id/role
 * Protected (admin). Update a user's role and ward.
 */
router.patch('/users/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const { role, ward } = req.body;
    if (!role || !['citizen', 'official', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Valid role is required' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    if (ward !== undefined) user.ward = ward;
    await user.save();

    const updated = await User.findById(user._id).select('-passwordHash');
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
