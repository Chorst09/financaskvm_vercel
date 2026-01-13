const https = require('https');
const fs = require('fs');

// Test bank accounts API
console.log('🔍 Testing bank accounts API...');

// Read cookies if available
let cookies = '';
try {
  cookies = fs.readFileSync('cookies.txt', 'utf8').trim();
  console.log('🍪 Using cookies from file');
} catch (e) {
  console.log('⚠️ No cookies file found, testing without auth');
}

const options = {
  hostname: 'financas-neon.vercel.app',
  port: 443,
  path: '/api/bank-accounts',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    ...(cookies && { 'Cookie': cookies })
  }
};

const req = https.request(options, (res) => {
  console.log(`📊 Status Code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('📥 Response:', data);
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        console.log(`✅ Found ${parsed.length} bank accounts:`);
        parsed.forEach((account, index) => {
          console.log(`  ${index + 1}. ${account.name || account.bankName} (${account.accountNumber}) - Type: ${account.accountType}`);
        });
      } else {
        console.log('📋 Response object:', JSON.stringify(parsed, null, 2));
      }
    } catch (e) {
      console.log('❌ Failed to parse JSON response');
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request error:', e);
});

req.end();