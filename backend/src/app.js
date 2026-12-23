const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const priceRoutes = require('./routes/prices');
const marketplaceRoutes = require('./routes/marketplace');
const storageRoutes = require('./routes/storage');
const healthCheckRoutes = require('./routes/healthCheck');
const insuranceRoutes = require('./routes/insurance');
const iotRoutes = require('./routes/iot');
const adminRoutes = require('./routes/admin');
const adminImportRoutes = require('./routes/adminImport');
const aiAgentRoutes = require('./routes/aiAgents');
const mandiRoutes = require('./routes/mandi');
const dlForecastRoutes = require('./routes/dlForecast');
const biRoutes = require('./routes/bi');
const alertRoutes = require('./routes/alerts');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
const allowedOrigins = Array.from(
  new Set([env.clientOrigin, 'http://localhost:3000', 'http://127.0.0.1:3000'].filter(Boolean))
);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS not allowed'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', priceRoutes);
app.use('/api', marketplaceRoutes);
app.use('/api', storageRoutes);
app.use('/api', healthCheckRoutes);
app.use('/api', insuranceRoutes);
app.use('/api', iotRoutes);
app.use('/api', adminRoutes);
app.use('/api', adminImportRoutes);
app.use('/api', aiAgentRoutes);
app.use('/api', dlForecastRoutes);
app.use('/api', biRoutes);
app.use('/api', alertRoutes);
app.use('/api', mandiRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
