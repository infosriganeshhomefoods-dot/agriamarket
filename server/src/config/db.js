const mongoose = require('mongoose');

mongoose.set('sanitizeFilter', true);

async function connectDb(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

async function disconnectDb() {
  await mongoose.disconnect();
}

module.exports = { connectDb, disconnectDb };
