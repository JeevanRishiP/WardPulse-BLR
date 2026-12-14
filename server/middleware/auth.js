import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * protect: verifies Authorization: Bearer <token>, loads user (without passwordHash)
 * onto req.user, returns 401 if missing/invalid.
 */
export const protect = async (req, res, next) => {
  let token = null;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

/**
 * authorize(...roles): 403 if req.user.role is not in the allowed roles.
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Role "${req.user.role}" is not authorized for this action`,
    });
  }
  next();
};
