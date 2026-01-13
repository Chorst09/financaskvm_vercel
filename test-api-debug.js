const https = require('https');
const fs = require('fs');

console.log('🔍 Testando API de debug de isolamento...');

// Tentar ler cookies se disponível
let cookies = '';
try {
  cookies = fs.readFileSync('cookies.txt', 'utf8').trim();
  console.log('🍪 Usando cookies do arquivo');
} catch (e) {
  console.log('⚠️ Sem cookies - testando sem autenticação');
}

const options = {
  hostname: 'financas-neon.vercel.app',
  port: 443,
  path: '/api/debug/user-isolation',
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