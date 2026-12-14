import express from 'express';
import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * GET /api/issues
 * Protected (any role). Filters: ward, status, category, search, assignedOnly.
 * Populates reportedBy & assignedTo. Sorted newest first.
 */
router.get('/', protect, async (req, res) => {
  try {
    const { ward, status, category, search, assignedOnly } = req.query;
    const filter = {};

    if (ward) filter.ward = ward;
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (assignedOnly === 'true') filter.assignedTo = { $ne: null };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { landmark: { $regex: search, $options: 'i' } },
      ];
    }

    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name email ward')
      .populate('assignedTo', 'name email ward')
      .sort({ createdAt: -1 });

    return res.json(issues);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/issues
 * Protected (citizen, admin). Creates issue with initial statusHistory entry.
 */
router.post('/', protect, authorize('citizen', 'admin'), async (req, res) => {
  try {
    const { title, description, category, ward, landmark, severity } = req.body;

    if (!title || !description || !category || !ward || !landmark) {
      return res.status(400).json({ message: 'Please enter all required fields' });
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      ward,
      landmark,
      severity: severity || 'Medium',
      reportedBy: req.user._id,
      statusHistory: [
        {
          status: 'Open',
          note: 'Issue reported',
          updatedBy: req.user._id,
        },
      ],
    });

    const populated = await Issue.findById(issue._id)
      .populate('reportedBy', 'name email ward')
      .populate('assignedTo', 'name email ward');

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * PATCH /api/issues/:id/upvote
 * Protected (citizen). Toggles req.user._id in upvotes array.
 */
router.patch('/:id/upvote', protect, authorize('citizen'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    const upvoteIndex = issue.upvotes.indexOf(req.user._id);
    if (upvoteIndex === -1) {
      issue.upvotes.push(req.user._id);
    } else {
      issue.upvotes.splice(upvoteIndex, 1);
    }

    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reportedBy', 'name email ward')
      .populate('assignedTo', 'name email ward');

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * PATCH /api/issues/:id/assign
 * Protected (admin). Validates officialId is a user with role 'official'.
 */
router.patch('/:id/assign', protect, authorize('admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const { officialId } = req.body;
    if (!officialId || !isValidObjectId(officialId)) {
      return res.status(400).json({ message: 'A valid officialId is required' });
    }

    const official = await User.findById(officialId);
    if (!official) {
      return res.status(404).json({ message: 'Official user not found' });
    }
    if (official.role !== 'official') {
      return res.status(400).json({ message: 'Assigned user must have role official' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    issue.assignedTo = official._id;
    issue.statusHistory.push({
      status: issue.status,
      note: `Assigned to ${official.name}`,
      updatedBy: req.user._id,
    });
    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reportedBy', 'name email ward')
      .populate('assignedTo', 'name email ward');

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * PATCH /api/issues/:id/status
 * Protected (official, admin). Officials can only update assigned issues.
 */
router.patch('/:id/status', protect, authorize('official', 'admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const { status, resolutionNote } = req.body;
    if (!status || !['Open', 'In Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Officials may only transition issues assigned to them.
    if (req.user.role === 'official') {
      if (!issue.assignedTo || issue.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: 'You can only update issues assigned to you',
        });
      }
    }

    issue.status = status;
    if (resolutionNote !== undefined) {
      issue.resolutionNote = resolutionNote;
    }
    issue.statusHistory.push({
      status,
      note: resolutionNote || `Status changed to ${status}`,
      updatedBy: req.user._id,
    });
    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate('reportedBy', 'name email ward')
      .populate('assignedTo', 'name email ward');

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
