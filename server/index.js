import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import path from 'path';

import authRoutes from './routes/auth.js';
import issueRoutes from './routes/issues.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Health check (public)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'WardPulse BLR' });
});

// Cached MongoDB connection helper for serverless / Fluid Compute & local dev
let cachedConnectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set');
  }
  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      cachedConnectionPromise = null;
      throw err;
    });
  }
  return cachedConnectionPromise;
}

// Ensure database is connected before handling API routes (except /api/health)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return res.status(500).json({ message: 'Database connection failed' });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/admin', adminRoutes);

// ---- Single-origin production build: serve client/dist (non-Vercel) ----
const __dirname = path.resolve();
const clientDist = path.join(__dirname, 'client', 'dist');

if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(clientDist));
  // SPA fallback: return index.html for every non-/api route
  app.get(/^((?!\/api).)*$/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`WardPulse BLR server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      });
    })
    .catch((error) => {
      console.error('MongoDB connection error:', error.message);
      process.exit(1);
    });
}

export default app;
