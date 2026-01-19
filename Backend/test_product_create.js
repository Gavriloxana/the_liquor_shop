
const http = require('http');

const BASE_URL = 'http://172.29.60.204:4000/api';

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

async function runTest() {
  console.log('--- Testing Product Creation ---');
  
  // 1. Login as admin
  console.log('Logging in as admin...');
  const loginRes = await makeRequest('POST', `${BASE_URL}/auth/login`, {
    email: 'test@example.com', // Using the one from integration test
    password: 'password123'
  });

  let token, user;
  if (loginRes.status !== 200) {
    console.log('Login failed, trying to register first...');
    const regRes = await makeRequest('POST', `${BASE_URL}/auth/register`, {
        name: 'Admin User',
        email: 'test@example.com',
        password: 'password123'
    });
    if (regRes.status !== 201) {
        console.error('Registration failed:', regRes.data);
        return;
    }
    token = regRes.data.token;
    user = regRes.data.user;
  } else {
    token = loginRes.data.token;
    user = loginRes.data.user;
  }
  
  if (!token) {
    console.error('No token obtained');
    return;
  }
  console.log('Logged in as:', user.name, 'Admin:', user.role === 'admin');

  // 2. Try to create product
  console.log('Attempting to create product via JSON...');
  const productData = {
    name: "Test Liquor " + Date.now(),
    price: 99.99,
    description: "Test description",
    category: "wine",
    stock: 50,
    countInStock: 50
  };

  const createRes = await makeRequest('POST', `${BASE_URL}/products`, productData, {
    'Authorization': `Bearer ${token}`
  });

  console.log('Status Code:', createRes.status);
  console.log('Response Body:', JSON.stringify(createRes.data, null, 2));

  if (createRes.status === 201) {
    console.log('✅ Success! JSON creation works.');
  } else {
    console.log('❌ Failed.');
  }
}

runTest();
