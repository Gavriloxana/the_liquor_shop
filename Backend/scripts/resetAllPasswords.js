const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
require('dotenv').config();

const connectDB = require('../src/config/db');

// Reset passwords for both users
const usersToReset = [
  { email: 'somchai@example.com', password: '123456' },
  { email: 'admin@liquorshop.com', password: 'admin123' }
];

async function resetAllPasswords() {
  try {
    await connectDB();
    console.log('\n🔐 Resetting passwords for all users...\n');

    for (const userData of usersToReset) {
      const email = userData.email.toLowerCase().trim();
      const newPassword = userData.password;

      console.log(`📧 Processing: ${email}`);
      
      const user = await User.findOne({ email });
      if (!user) {
        console.log(`   ⚠️  User not found: ${email}`);
        continue;
      }

      console.log(`   ✅ User found: ${user.name} (${user.role})`);
      console.log(`   🔐 Resetting password to: ${newPassword}`);
      
      const hash = await bcrypt.hash(newPassword, 10);
      user.password = hash;
      await user.save();

      console.log(`   ✅ Password reset successful!\n`);
    }

    console.log('📋 Summary of login credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Customer Account:');
    console.log('   Email: somchai@example.com');
    console.log('   Password: 123456');
    console.log('');
    console.log('Admin Account:');
    console.log('   Email: admin@liquorshop.com');
    console.log('   Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    console.log('✅ All passwords reset successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting passwords:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

resetAllPasswords();



