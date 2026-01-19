const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../src/models/User');

async function setAdminRole() {
  try {
    // เชื่อมต่อ MongoDB
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error('❌ MONGODB_URI is not set in .env file');
      process.exit(1);
    }

    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // หา user ที่มี email = admin@liquorshop.com
    const email = 'admin@liquorshop.com';
    const user = await User.findOne({ email });

    if (!user) {
      console.error(`❌ User with email "${email}" not found`);
      console.log('💡 Please register admin account first');
      await mongoose.disconnect();
      process.exit(1);
    }

    // ตรวจสอบ role ปัจจุบัน
    if (user.role === 'admin') {
      console.log(`✅ User "${email}" is already an admin`);
      await mongoose.disconnect();
      process.exit(0);
    }

    // เปลี่ยน role เป็น admin
    user.role = 'admin';
    await user.save();

    console.log(`✅ Successfully changed role to "admin" for user: ${email}`);
    console.log(`   User ID: ${user._id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

setAdminRole();

