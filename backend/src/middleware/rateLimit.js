const rateLimit = require('express-rate-limit');
const env = require('../config/env');

function makeLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max: env.nodeEnv === 'test' ? 1000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });
}

const authLimiter = makeLimiter(15 * 60 * 1000, 20, 'Too many authentication attempts, please try again later');
const uploadLimiter = makeLimiter(15 * 60 * 1000, 30, 'Too many upload requests, please try again later');
const iotLimiter = makeLimiter(60 * 1000, 60, 'Too many device readings');

module.exports = { authLimiter, uploadLimiter, iotLimiter };
