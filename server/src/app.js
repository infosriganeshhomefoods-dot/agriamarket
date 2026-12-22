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
import listingRoutes from './routes/listings.js';
import buyerRoutes from './routes/buyers.js';
import requirementRoutes from './routes/requirements.js';
import offerRoutes from './routes/offers.js';
import reportRoutes from './routes/reports.js';
import profitRoutes from './routes/profit.js';
import adminBuyerRoutes from './routes/adminBuyers.js';
import storageRoutes from './routes/storage.js';
import guidanceRoutes from './routes/guidance.js';
import insuranceRoutes from './routes/insurance.js';
import iotRoutes from './routes/iot.js';
import adminMonitoringRoutes from './routes/adminMonitoring.js';

mongoose.set('sanitizeFilter', true);

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", process.env.CLIENT_ORIGIN || 'http://localhost:5173']
      }
    }
  })
);
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] && req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    return next();
  });
}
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
app.use('/api/admin/buyers', adminBuyerRoutes);
app.use('/api/admin', adminMonitoringRoutes);
app.use('/api/admin', adminContentRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/buyers', buyerRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/profit', profitRoutes);
app.use('/api/storage', storageRoutes);
app.use('/api/guidance', guidanceRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/iot', iotRoutes);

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
