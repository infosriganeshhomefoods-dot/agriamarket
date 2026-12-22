import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from './app.js';
import User from './models/User.js';
import Buyer from './models/Buyer.js';
import Price from './models/Price.js';
import Storage from './models/Storage.js';
import Guidance from './models/Guidance.js';
import Listing from './models/Listing.js';
import Requirement from './models/Requirement.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'demo-only-local-jwt-secret-32-chars';

const mongod = await MongoMemoryServer.create();
await mongoose.connect(mongod.getUri());

const passHash = await bcrypt.hash('demo1234', 10);

const farmer = await User.create({
  name: 'Raju (DEMO Farmer)',
  phone: '9876543210',
  passwordHash: passHash,
  role: 'farmer',
  language: 'te',
  district: 'Annamayya',
  mandal: 'Madanapalle',
  consentAt: new Date()
});

const buyerUser = await User.create({
  name: 'Suresh (DEMO Buyer)',
  phone: '9876543211',
  passwordHash: passHash,
  role: 'buyer',
  language: 'en',
  district: 'Guntur',
  consentAt: new Date()
});

await User.create({
  name: 'Admin (DEMO)',
  phone: '9000000000',
  passwordHash: passHash,
  role: 'admin',
  language: 'en',
  consentAt: new Date()
});

const buyer = await Buyer.create({
  userId: buyerUser._id,
  company: 'FreshAgro Foods (DEMO)',
  licenceRef: 'DEMO-LIC-001',
  contactName: 'Suresh',
  location: { type: 'Point', coordinates: [78.51, 13.56] },
  cropsWanted: ['Tomato', 'Onion', 'Chilli'],
  verified: true,
  verifiedAt: new Date()
});

const today = new Date();
const demoPrices = [];
for (let i = 14; i >= 0; i--) {
  const d = new Date(today);
  d.setUTCDate(today.getUTCDate() - i);
  d.setUTCHours(0, 0, 0, 0);
  demoPrices.push(
    {
      date: d,
      state: 'Andhra Pradesh',
      district: 'Annamayya',
      market: 'Madanapalle',
      commodity: 'Tomato',
      variety: 'Local',
      minPrice: 1700 + i * 15,
      maxPrice: 2200 + i * 15,
      modalPrice: 1950 + i * 15,
      arrivals: 110 + (i % 5) * 15,
      source: 'DEMO'
    },
    {
      date: d,
      state: 'Andhra Pradesh',
      district: 'Guntur',
      market: 'Guntur',
      commodity: 'Chilli',
      variety: 'Teja',
      minPrice: 13500,
      maxPrice: 15200,
      modalPrice: 14400 + (i % 4) * 100,
      arrivals: 240,
      source: 'DEMO'
    }
  );
}
await Price.insertMany(demoPrices);

await Storage.create({
  name: 'Madanapalle Cold Room (DEMO)',
  type: 'cold',
  geo: { type: 'Point', coordinates: [78.5, 13.55] },
  district: 'Annamayya',
  contact: 'DEMO-08571-000000',
  capacity: 500,
  sourceUrl: 'https://wdra.gov.in',
  verifiedAt: new Date()
});

await Guidance.create({
  crop: 'Tomato',
  harvestSigns: {
    te: 'దూర రవాణా కోసం ఆకుపచ్చ-పసుపు (బ్రేకర్) దశలో కోయండి (DEMO)',
    en: 'Harvest at mature green to breaker stage for distance transport (DEMO)'
  },
  preservation: {
    te: 'నీడలో, క్రేట్లలో 12–15°C వద్ద నిల్వ చేయండి (DEMO)',
    en: 'Keep in shade in crates at 12–15°C; process surplus into puree (DEMO)'
  },
  storageTemp: '12-15 C',
  source: 'DEMO (ICAR-IIHR reference)',
  published: true
});

await Listing.create({
  farmerId: farmer._id,
  crop: 'Tomato',
  variety: 'Local',
  quantity: 20,
  expectedPrice: 2100,
  location: { type: 'Point', coordinates: [78.49, 13.55] },
  status: 'open'
});

await Requirement.create({
  buyerId: buyer._id,
  crop: 'Tomato',
  quantity: 30,
  price: 2150,
  validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  status: 'open'
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`DEMO server running on http://localhost:${PORT}`);
});
