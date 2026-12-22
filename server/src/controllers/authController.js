import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
  registerSchema,
  loginSchema,
  updateMeSchema,
  deleteMeSchema
} from '../validators/auth.js';

const BCRYPT_ROUNDS = 12;

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message
  }));
}

export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: formatZodErrors(parsed.error)
      });
    }

    const { password, ...rest } = parsed.data;
    delete rest.consent;
    if (await User.exists({ phone: rest.phone })) {
      return res.status(409).json({ message: 'Already registered' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await User.create({
      ...rest,
      passwordHash,
      consentAt: new Date()
    });

    return res.status(201).json({ message: 'Registered' });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(401).json({ message: 'Wrong phone or password' });
    }

    const user = await User.findOne({ phone: parsed.data.phone }).select('+passwordHash');
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Wrong phone or password' });
    }

    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Wrong phone or password' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '1h' }
    );

    return res.json({ role: user.role, token });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Login required' });
    }
    return res.json({
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      language: user.language,
      district: user.district,
      mandal: user.mandal,
      consentAt: user.consentAt
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const parsed = updateMeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: formatZodErrors(parsed.error)
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'Not found' });
    }

    return res.json({
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      language: user.language,
      district: user.district,
      mandal: user.mandal
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMe(req, res, next) {
  try {
    const parsed = deleteMeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: formatZodErrors(parsed.error)
      });
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Login required' });
    }

    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          active: false,
          name: 'Deleted User',
          phone: `del_${user.id}`
        },
        $unset: { district: 1, mandal: 1 }
      }
    );

    return res.json({ message: 'Account deleted' });
  } catch (err) {
    return next(err);
  }
}
