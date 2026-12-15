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

// Health check (public) - no DB required
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'WardPulse BLR' });
});

// ---- Cached Mongoose connection for serverless (Vercel) ----
// Reuses the connection across invocations to avoid cold-start reconnect latency.
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set');
  }
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, { bufferCommands: false })
      .then((mongoose) => mongoose)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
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

// ---- Single-origin production build: serve client/dist (Render / local) ----
// On Vercel, static files and SPA fallback are handled by vercel.json.
const __dirname = path.resolve();
const clientDist = path.join(__dirname, 'client', 'dist');

if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(clientDist));
  app.get(/^((?!\/api).)*$/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Only listen when run directly (local dev / Render), not on Vercel serverless.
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

export { app };
export default app;
