// Simple test script to verify backend integration
const https = require('https');
const http = require('http');

const BACKEND_URL = 'http://localhost:3001';

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const req = client.request(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ ok: res.statusCode < 400, status: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ ok: res.statusCode < 400, status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    
    if (options.body) {
      req.write(options.body);
    }
    
    req.end();
  });
}

async function testBackend() {
  console.log('🔍 Testing backend integration...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await makeRequest(`${BACKEND_URL}/health`);
    if (healthResponse.ok) {
      console.log(`✅ Health check: ${healthResponse.data.status}\n`);
    } else {
      console.log(`❌ Health check failed: ${healthResponse.status}\n`);
      return;
    }

    // Test 2: Login with test credentials
    console.log('2. Testing login...');
    const loginResponse = await makeRequest(`${BACKEND_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'chorstconsult@gmail.com',
        password: 'Chorst@2025',
      }),
    });

    if (loginResponse.ok) {
      console.log(`✅ Login successful: ${loginResponse.data.data.user.email}`);
      const token = loginResponse.data.data.token;
      console.log(`🔑 Token received: ${token.substring(0, 20)}...\n`);

      // Test 3: Get vehicles with token
      console.log('3. Testing vehicles API...');
      const vehiclesResponse = await makeRequest(`${BACKEND_URL}/api/v1/vehicles`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (vehiclesResponse.ok) {
        console.log(`✅ Vehicles API: ${vehiclesResponse.data.data.length} vehicles found`);
        if (vehiclesResponse.data.data.length > 0) {
          const vehicle = vehiclesResponse.data.data[0];
          console.log(`   First vehicle: ${vehicle.name} - ${vehicle.brand} ${vehicle.model}`);
        }
      } else {
        console.log(`❌ Vehicles API error: ${vehiclesResponse.data.error}`);
      }

      // Test 4: Get forecasts with token
      console.log('\n4. Testing forecasts API...');
      const forecastsResponse = await makeRequest(`${BACKEND_URL}/api/v1/forecasts`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (forecastsResponse.ok) {
        console.log(`✅ Forecasts API: ${forecastsResponse.data.data.length} forecasts found`);
        if (forecastsResponse.data.data.length > 0) {
          const forecast = forecastsResponse.data.data[0];
          console.log(`   First forecast: ${forecast.description} - R$ ${forecast.amount}`);
        }
      } else {
        console.log(`❌ Forecasts API error: ${forecastsResponse.data.error}`);
      }

    } else {
      console.log(`❌ Login failed: ${loginResponse.data.error}`);
    }

  } catch (error) {
    console.log(`❌ Test failed: ${error.message}`);
  }

  console.log('\n🏁 Backend integration test completed!');
}

testBackend();