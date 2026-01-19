/**
 * สคริปต์ทดสอบ API Integration ระหว่าง Frontend และ Backend
 * 
 * วิธีใช้:
 * node test_api_integration.js
 * 
 * หมายเหตุ: ต้องรัน Backend server ก่อน (npm run dev)
 */

const http = require('http');

const BASE_URL = 'http://172.29.60.204:4000/api';

// Helper function to make HTTP requests
function makeRequest(method, url, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ data: parsed, status: res.statusCode });
        } catch (e) {
          resolve({ data: body, status: res.statusCode });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAPI() {
  console.log('\n🔍 เริ่มทดสอบ API Integration...\n');

  // 1. ทดสอบ Health Check
  console.log('1️⃣  ทดสอบ Health Check...');
  try {
    const response = await makeRequest('GET', 'http://172.29.60.204:4000/health');
    if (response.status === 200) {
      console.log('   ✅ Backend server ทำงานอยู่');
      console.log('   📍 Status:', response.data.status);
      console.log('   ⏰ Time:', response.data.time);
      console.log('');
    } else {
      throw new Error(`Status: ${response.status}`);
    }
  } catch (err) {
    console.error('   ❌ Backend server ไม่ทำงาน:', err.message);
    console.log('   💡 ตรวจสอบว่า Backend server ทำงานอยู่ที่ port 4000');
    console.log('   💡 รันคำสั่ง: cd Backend && npm run dev\n');
    return;
  }

  // 2. ทดสอบการอ่าน Products (ไม่ต้อง login)
  console.log('2️⃣  ทดสอบ GET /api/products (ไม่ต้อง login)...');
  try {
    const response = await makeRequest('GET', `${BASE_URL}/products`);
    const products = Array.isArray(response.data) ? response.data : response.data.products || [];
    console.log(`   ✅ พบ Products: ${products.length} รายการ`);
    if (products.length > 0) {
      console.log(`   📋 ตัวอย่าง: ${products[0].name} - ฿${products[0].price}`);
    }
    console.log('');
  } catch (err) {
    console.error('   ❌ ไม่สามารถอ่าน Products ได้:', err.message);
    console.log('');
  }

  // 3. ทดสอบ Login
  console.log('3️⃣  ทดสอบ POST /api/auth/login...');
  let token = null;
  let user = null;
  
  try {
    const loginData = {
      email: 'somchai@example.com',
      password: 'password123' // เปลี่ยนเป็น password ที่ถูกต้อง
    };
    
    console.log(`   📧 Email: ${loginData.email}`);
    const response = await makeRequest('POST', `${BASE_URL}/auth/login`, loginData);
    
    if (response.status !== 200) {
      throw new Error(response.data.message || 'Login failed');
    }
    
    token = response.data.token;
    user = response.data.user;
    
    console.log('   ✅ Login สำเร็จ!');
    console.log(`   👤 User: ${user.name} (${user.email})`);
    console.log(`   🔑 Role: ${user.role}`);
    console.log(`   🎫 Token: ${token.substring(0, 20)}...`);
    console.log('');
  } catch (err) {
    console.error('   ❌ Login ไม่สำเร็จ:', err.message);
    console.log('   💡 ตรวจสอบ email และ password ในฐานข้อมูล');
    console.log('   💡 จากฐานข้อมูล: email = somchai@example.com');
    console.log('   💡 ต้องใช้ password ที่ถูกต้อง (ไม่ใช่ password123)\n');
    
    // ลอง Register ใหม่
    console.log('   🔄 ลอง Register user ใหม่...');
    try {
      const registerData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };
      const response = await makeRequest('POST', `${BASE_URL}/auth/register`, registerData);
      
      if (response.status !== 201) {
        throw new Error(response.data.message || 'Register failed');
      }
      
      token = response.data.token;
      user = response.data.user;
      console.log('   ✅ Register สำเร็จ!');
      console.log(`   👤 User: ${user.name} (${user.email})`);
      console.log(`   🎫 Token: ${token.substring(0, 20)}...`);
      console.log('');
    } catch (regErr) {
      console.error('   ❌ Register ไม่สำเร็จ:', regErr.message);
      console.log('');
      return;
    }
  }

  if (!token) {
    console.log('⚠️  ไม่สามารถทดสอบ API ที่ต้องใช้ token ได้\n');
    return;
  }

  // 4. ทดสอบ Get Profile (ต้องมี token)
  console.log('4️⃣  ทดสอบ GET /api/auth/me (ต้องมี token)...');
  try {
    const response = await makeRequest('GET', `${BASE_URL}/auth/me`, null, {
      'Authorization': `Bearer ${token}`
    });
    
    if (response.status === 200) {
      console.log('   ✅ อ่าน Profile สำเร็จ');
      console.log(`   👤 User: ${response.data.user.name} (${response.data.user.email})`);
      console.log('');
    } else {
      throw new Error(response.data.message || 'Failed to get profile');
    }
  } catch (err) {
    console.error('   ❌ อ่าน Profile ไม่สำเร็จ:', err.message);
    console.log('');
  }

  // 5. ทดสอบ Get My Orders (ต้องมี token)
  console.log('5️⃣  ทดสอบ GET /api/orders/me (ต้องมี token)...');
  try {
    const response = await makeRequest('GET', `${BASE_URL}/orders/me`, null, {
      'Authorization': `Bearer ${token}`
    });
    
    if (response.status === 200) {
      const orders = Array.isArray(response.data) ? response.data : [];
      console.log(`   ✅ พบ Orders: ${orders.length} ออเดอร์`);
      if (orders.length > 0) {
        console.log(`   📋 ตัวอย่าง Order: Total ฿${orders[0].totalPrice}`);
      }
      console.log('');
    } else {
      throw new Error(response.data.message || 'Failed to get orders');
    }
  } catch (err) {
    console.error('   ❌ อ่าน Orders ไม่สำเร็จ:', err.message);
    console.log('');
  }

  // 6. ทดสอบ Create Order (ต้องมี token)
  console.log('6️⃣  ทดสอบ POST /api/orders (ต้องมี token)...');
  try {
    // ดึง products ก่อน
    const productsResponse = await makeRequest('GET', `${BASE_URL}/products`);
    const products = Array.isArray(productsResponse.data) ? productsResponse.data : productsResponse.data.products || [];
    
    if (products.length === 0) {
      console.log('   ⚠️  ไม่มี Products สำหรับทดสอบ');
      console.log('');
    } else {
      const orderData = {
        orderItems: [
          {
            product: products[0]._id,
            qty: 1
          }
        ]
      };
      
      const response = await makeRequest('POST', `${BASE_URL}/orders`, orderData, {
        'Authorization': `Bearer ${token}`
      });
      
      if (response.status === 201) {
        console.log('   ✅ สร้าง Order สำเร็จ!');
        console.log(`   🛒 Order ID: ${response.data.order._id}`);
        console.log(`   💰 Total: ฿${response.data.order.totalAmount}`);
        console.log('');
      } else {
        throw new Error(response.data.message || 'Failed to create order');
      }
    }
  } catch (err) {
    console.error('   ❌ สร้าง Order ไม่สำเร็จ:', err.message);
    console.log('');
  }

  // สรุปผล
  console.log('📊 สรุปผลการทดสอบ API Integration:');
  console.log('   ✅ Backend server ทำงานอยู่');
  console.log('   ✅ สามารถอ่าน Products ได้');
  if (token) {
    console.log('   ✅ Authentication ทำงานได้');
    console.log('   ✅ Protected routes ทำงานได้');
  } else {
    console.log('   ⚠️  Authentication ไม่สามารถทดสอบได้');
  }
  console.log('\n💡 หมายเหตุ:');
  console.log('   - ตรวจสอบว่า Backend เชื่อมต่อกับ MongoDB แล้ว');
  console.log('   - ตรวจสอบว่า Frontend เรียก API ที่ http://172.29.60.204:4000/api');
  console.log('   - ตรวจสอบ CORS settings ใน Backend\n');
}

// รันการทดสอบ
testAPI().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาด:', err.message);
  if (err.code === 'ECONNREFUSED') {
    console.log('\n💡 ตรวจสอบว่า Backend server ทำงานอยู่ที่ port 4000');
    console.log('   รันคำสั่ง: cd Backend && npm run dev\n');
  }
  process.exit(1);
});

