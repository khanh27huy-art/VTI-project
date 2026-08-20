require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../src/models/user.model');

const createAdmin = async () => {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Cần khai báo MONGODB_URI, ADMIN_EMAIL và ADMIN_PASSWORD trong backend/.env.');
  }

  if (ADMIN_PASSWORD.length < 6) {
    throw new Error('ADMIN_PASSWORD phải có ít nhất 6 ký tự.');
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  await mongoose.connect(MONGODB_URI);

  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        fullName: 'SkyCheck Administrator',
        email,
        password,
        role: 'admin'
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin account ready: ${user.email}`);
  await mongoose.disconnect();
};

createAdmin().catch(async (error) => {
  console.error(`Cannot create admin: ${error.message}`);
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  process.exitCode = 1;
});
