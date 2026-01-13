const https = require('https');

// Test production API
const testData = {
  name: "Teste Visa Production",
  cardNumber: "Visa",
  limit: 1000,
  dueDay: 15,
  closingDay: 10
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'financas-neon.vercel.app',
  port: 443,
  path: '/api/credit-cards',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
    // Add any auth headers if needed
  }
};

console.log('🔍 Testing production API...');
console.log('📤 Sending data:', testData);

const req = https.request(options, (res) => {
  console.log(`📊 Status Code: ${res.statusCode}`);
  console.log(`📋 Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('📥 Response:', data);
    try {
      const parsed = JSON.parse(data);
      console.log('✅ Parsed response:', JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('❌ Failed to parse JSON response');
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request error:', e);
});

req.write(postData);
req.end();