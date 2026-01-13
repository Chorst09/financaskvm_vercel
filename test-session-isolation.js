// Test para verificar se há problema de sessão
const https = require('https');

async function testSessionIsolation() {
  console.log('🔍 Testando isolamento de sessão...');
  
  // Simular requisição para API de transações
  const testAPI = (path, description) => {
    return new Promise((resolve) => {
      const options = {
        hostname: 'financas-neon.vercel.app',
        port: 443,
        path: path,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      };

      console.log(`\n📡 Testando: ${description}`);
      console.log(`🔗 URL: https://financas-neon.vercel.app${path}`);

      const req = https.request(options, (res) => {
        console.log(`📊 Status: ${res.statusCode}`);
        
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode === 401) {
              console.log('🔒 Não autorizado (esperado sem autenticação)');
            } else if (res.statusCode === 200 && Array.isArray(parsed)) {
              console.log(`📋 Retornou ${parsed.length} itens`);
              if (parsed.length > 0) {
                console.log(`🔍 Primeiro item:`, JSON.stringify(parsed[0], null, 2));
              }
            } else {
              console.log('📄 Resposta:', JSON.stringify(parsed, null, 2));
            }
          } catch (e) {
            console.log('❌ Erro ao fazer parse da resposta');
          }
          resolve();
        });
      });

      req.on('error', (e) => {
        console.error('❌ Erro na requisição:', e.message);
        resolve();
      });

      req.end();
    });
  };

  // Testar várias APIs sem autenticação
  await testAPI('/api/transactions', 'API de Transações');
  await testAPI('/api/bank-accounts', 'API de Contas Bancárias');
  await testAPI('/api/credit-cards', 'API de Cartões de Crédito');
  await testAPI('/api/forecast-items', 'API de Previsões');
  
  console.log('\n✅ Teste concluído. Todas as APIs devem retornar 401 (Não autorizado) sem autenticação.');
  console.log('🔒 Se alguma API retornou dados, há um problema de segurança!');
}

testSessionIsolation();