import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import healthRoutes from './routes/health.js';
import healthCheckRoutes from './routes/healthCheck.js';
import authRoutes from './routes/auth.js';
import metaRoutes from './routes/meta.js';
import priceRoutes from './routes/prices.js';
import adminDataRoutes from './routes/adminData.js';
import adminContentRoutes from './routes/adminContent.js';

mongoose.set('sanitizeFilter', true);

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/health', healthRoutes);
app.use('/api/health', healthCheckRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/meta', metaRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/admin/data', adminDataRoutes);
app.use('/api/admin', adminContentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) {
    console.error('Server error:', err.message);
  }
  res.status(status).json({ message: status >= 500 ? 'Request failed' : err.message });
});

export default app;
