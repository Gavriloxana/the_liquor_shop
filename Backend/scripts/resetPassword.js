const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
require('dotenv').config();

const connectDB = require('../src/config/db');

// รับ email และ password จาก command line arguments
const email = process.argv[2] || 'somchai@example.com';
const newPassword = process.argv[3] || '123456';

async function resetPassword() {
  try {
    await connectDB();
    console.log(`\n🔍 Searching for user: ${email}`);

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log(`❌ User not found: ${email}`);
      console.log('💡 Available users:');
      const allUsers = await User.find({}).select('email name role');
      allUsers.forEach(u => {
        console.log(`   - ${u.email} (${u.name}) - ${u.role}`);
      });
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`✅ User found: ${user.name} (${user.email})`);
    console.log('🔐 Hashing new password...');
    
    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    await user.save();

    console.log(`\n✅ Password reset successful!`);
    console.log(`   Email: ${user.email}`);
    console.log(`   New Password: ${newPassword}`);
    console.log(`   Role: ${user.role}`);
    console.log(`\n💡 You can now login with these credentials\n`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting password:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

resetPassword();
