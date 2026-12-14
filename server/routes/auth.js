import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const userResponse = (user) => {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.passwordHash;
  return {
    id: obj._id,
    _id: obj._id,
    name: obj.name,
    email: obj.email,
    role: obj.role,
    ward: obj.ward,
  };
};

/**
 * POST /api/auth/register
 * Public. Always creates a citizen (never trusts client-supplied role).
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'User already exists' });
    }

    // NOTE: role is hardcoded to 'citizen' — client-supplied role is ignored.
    const user = await User.create({
      name,
      email,
      passwordHash: password, // hashed by User.pre('save')
      role: 'citizen',
    });

    return res.status(201).json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/auth/login
 * Public. Validates credentials.
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter email and password' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/auth/me
 * Protected (any role). Returns current user.
 */
router.get('/me', protect, async (req, res) => {
  return res.json({ user: userResponse(req.user) });
});

export default router;
