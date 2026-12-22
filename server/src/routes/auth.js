const express = require('express');
const bcrypt = require('bcryptjs');
const { User, AuditLog } = require('../models');
const { signToken, requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const {
  registerSchema,
  loginSchema,
  updateMeSchema,
  deleteMeSchema,
  validate,
} = require('../validators/auth');

const router = express.Router();
const BCRYPT_COST = 12;

router.post('/register', authLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const { name, phone, password, role, language, district, mandal } = req.validated;
    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(409).json({ message: 'Account already exists for this phone number' });
    }
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    const user = await User.create({
      name,
      phone,
      passwordHash,
      role,
      language: language || 'te',
      district,
      mandal,
      consentAt: new Date(),
    });
    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        language: user.language,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { phone, password } = req.validated;
    const user = await User.findOne({ phone }).select('+passwordHash');
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Invalid phone number or password' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid phone number or password' });
    }
    const token = signToken(user);
    return res.json({
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        language: user.language,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  const u = req.user;
  return res.json({
    id: u._id,
    name: u.name,
    phone: u.phone,
    role: u.role,
    language: u.language,
    district: u.district,
    mandal: u.mandal,
    consentAt: u.consentAt,
  });
});

router.patch('/me', requireAuth, validate(updateMeSchema), async (req, res, next) => {
  try {
    const updates = req.validated;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    return res.json({
      id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      language: user.language,
      district: user.district,
      mandal: user.mandal,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/me', requireAuth, validate(deleteMeSchema), async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const ok = await bcrypt.compare(req.validated.password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid password' });
    }
    user.active = false;
    user.name = 'Deleted User';
    user.district = undefined;
    user.mandal = undefined;
    await user.save();
    await AuditLog.create({
      actor: user._id,
      action: 'account.delete',
      target: String(user._id),
      ip: req.ip,
    });
    return res.json({ message: 'Account deactivated and personal data removed' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
