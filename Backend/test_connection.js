/**
 * สคริปต์ทดสอบการเชื่อมต่อ Frontend, Backend และ MongoDB
 * 
 * วิธีใช้:
 * node test_connection.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Order = require('./src/models/Order');

async function testConnection() {
  console.log('\n🔍 เริ่มทดสอบการเชื่อมต่อ...\n');
  
  // 1. ทดสอบการเชื่อมต่อ MongoDB
  console.log('1️⃣  ทดสอบการเชื่อมต่อ MongoDB...');
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error('❌ MONGODB_URI ไม่ได้ตั้งค่าในไฟล์ .env');
      process.exit(1);
    }
    
    console.log('   📍 MongoDB URI:', uri.replace(/\/\/.*@/, '//***:***@')); // ซ่อน credentials
    
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('   ✅ เชื่อมต่อ MongoDB สำเร็จ\n');
  } catch (err) {
    console.error('   ❌ เชื่อมต่อ MongoDB ไม่สำเร็จ:', err.message);
    process.exit(1);
  }

  // 2. ทดสอบการอ่านข้อมูล Users
  console.log('2️⃣  ทดสอบการอ่านข้อมูล Users...');
  try {
    const users = await User.find({}).select('-password').limit(5);
    console.log(`   ✅ พบ Users ทั้งหมด: ${users.length} คน`);
    if (users.length > 0) {
      console.log('   📋 ตัวอย่าง Users:');
      users.forEach((user, index) => {
        console.log(`      ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
      });
    }
    console.log('');
  } catch (err) {
    console.error('   ❌ อ่านข้อมูล Users ไม่สำเร็จ:', err.message);
  }

  // 3. ทดสอบการอ่านข้อมูล Products
  console.log('3️⃣  ทดสอบการอ่านข้อมูล Products...');
  try {
    const products = await Product.find({ isActive: true }).limit(5);
    console.log(`   ✅ พบ Products ทั้งหมด: ${products.length} รายการ`);
    if (products.length > 0) {
      console.log('   📋 ตัวอย่าง Products:');
      products.forEach((product, index) => {
        console.log(`      ${index + 1}. ${product.name} - ฿${product.price} - Stock: ${product.stock || product.countInStock || 0}`);
      });
    }
    console.log('');
  } catch (err) {
    console.error('   ❌ อ่านข้อมูล Products ไม่สำเร็จ:', err.message);
  }

  // 4. ทดสอบการอ่านข้อมูล Orders
  console.log('4️⃣  ทดสอบการอ่านข้อมูล Orders...');
  try {
    const orders = await Order.find({}).limit(5);
    console.log(`   ✅ พบ Orders ทั้งหมด: ${orders.length} ออเดอร์`);
    if (orders.length > 0) {
      console.log('   📋 ตัวอย่าง Orders:');
      for (const order of orders) {
        const user = await User.findById(order.user).select('name email');
        console.log(`      - Order ID: ${order._id} - User: ${user?.name || 'N/A'} - Total: ฿${order.totalAmount}`);
      }
    }
    console.log('');
  } catch (err) {
    console.error('   ❌ อ่านข้อมูล Orders ไม่สำเร็จ:', err.message);
  }

  // 5. ทดสอบการค้นหา User ด้วย Email
  console.log('5️⃣  ทดสอบการค้นหา User ด้วย Email...');
  try {
    const testEmail = 'somchai@example.com';
    const user = await User.findOne({ email: testEmail.toLowerCase() });
    if (user) {
      console.log(`   ✅ พบ User: ${user.name} (${user.email})`);
      console.log(`      Role: ${user.role}`);
      console.log(`      Password Hash: ${user.password.substring(0, 20)}...`);
    } else {
      console.log(`   ⚠️  ไม่พบ User ที่มี email: ${testEmail}`);
    }
    console.log('');
  } catch (err) {
    console.error('   ❌ ค้นหา User ไม่สำเร็จ:', err.message);
  }

  // 6. สรุปผลการทดสอบ
  console.log('📊 สรุปผลการทดสอบ:');
  try {
    const userCount = await User.countDocuments({});
    const productCount = await Product.countDocuments({ isActive: true });
    const orderCount = await Order.countDocuments({});
    
    console.log(`   👥 Users: ${userCount} คน`);
    console.log(`   📦 Products: ${productCount} รายการ`);
    console.log(`   🛒 Orders: ${orderCount} ออเดอร์`);
    console.log('');
    
    console.log('✅ การทดสอบเสร็จสมบูรณ์!');
    console.log('💡 หมายเหตุ: ตรวจสอบว่า Backend server ทำงานอยู่ที่ port 4000');
    console.log('💡 และ Frontend สามารถเรียก API ได้ที่ http://172.29.60.204:4000/api\n');
  } catch (err) {
    console.error('   ❌ สรุปผลไม่สำเร็จ:', err.message);
  }

  await mongoose.disconnect();
  console.log('🔌 ปิดการเชื่อมต่อ MongoDB\n');
}

// รันการทดสอบ
testConnection().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาด:', err);
  process.exit(1);
});



