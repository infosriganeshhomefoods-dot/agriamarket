import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from '../models/User.js';

export async function seedAdmin({ name, phone, password }) {
  if (!name || !phone || !password) {
    throw new Error('ADMIN_NAME, ADMIN_PHONE, and ADMIN_PASSWORD are required');
  }
  const existing = await User.findOne({ phone });
  if (existing) {
    return { created: false, user: existing };
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    phone,
    passwordHash,
    role: 'admin',
    language: 'en',
    consentAt: new Date(),
    active: true
  });
  return { created: true, user };
}

if (process.argv[1] && process.argv[1].endsWith('seedAdmin.js')) {
  (async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const result = await seedAdmin({
      name: process.env.ADMIN_NAME,
      phone: process.env.ADMIN_PHONE,
      password: process.env.ADMIN_PASSWORD
    });
    console.log(result.created ? 'Admin created' : 'Admin already exists');
    await mongoose.disconnect();
  })().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
}
