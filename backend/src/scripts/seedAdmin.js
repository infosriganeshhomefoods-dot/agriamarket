const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { connectDb, disconnectDb } = require('../config/db');
const { User } = require('../models');

async function seedAdmin() {
  const phone = process.env.ADMIN_PHONE || '9000000000';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  await connectDb(env.mongodbUri);
  const existing = await User.findOne({ phone });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name: 'System Admin',
      phone,
      passwordHash,
      role: 'admin',
      language: 'en',
      consentAt: new Date(),
    });
    console.log('Admin account seeded');
  } else {
    console.log('Admin account already exists');
  }
  await disconnectDb();
}

seedAdmin().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
