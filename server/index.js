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

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/admin', adminRoutes);

// ---- Single-origin production build: serve client/dist ----
const __dirname = path.resolve();
const clientDist = path.join(__dirname, 'client', 'dist');

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDist));
  // SPA fallback: return index.html for every non-/api route
  app.get(/^((?!\/api).)*$/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

mongoose
  .connect(process.env.MONGO_URI)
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
