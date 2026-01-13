const https = require('https');

console.log('🔍 Promovendo usuário para admin...');

const options = {
  hostname: 'financas-neon.vercel.app',
  port: 443,
  path: '/api/make-admin',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    // Você precisará estar logado no site para isso funcionar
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
      console.log('✅ Parsed response:', JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('❌ Failed to parse JSON response');
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request error:', e);
});

req.end();