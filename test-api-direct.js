// Teste direto das APIs para verificar se estão retornando dados
const https = require('https');

async function testAPIDirect() {
  console.log('🔍 TESTANDO APIs DIRETAMENTE...');
  console.log('=' .repeat(50));
  
  const baseUrl = 'https://www.financaszen.com.br';
  const endpoints = [
    '/api/transactions',
    '/api/bank-accounts',
    '/api/credit-cards',
    '/api/forecast-items',
    '/api/vehicles',
    '/api/categories'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`\n📡 Testando: ${endpoint}`);
      
      const response = await fetch(`${baseUrl}${endpoint}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
      });
      
      console.log(`   Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          console.log(`   ✅ Retornou ${data.length} itens`);
          if (data.length > 0) {
            console.log(`   📋 Primeiro item: ${JSON.stringify(data[0]).substring(0, 100)}...`);
          }
        } else {
          console.log(`   📋 Resposta: ${JSON.stringify(data).substring(0, 100)}...`);
        }
      } else {
        const errorText = await response.text();
        console.log(`   ❌ Erro: ${errorText.substring(0, 200)}`);
      }
      
    } catch (error) {
      console.log(`   ❌ Erro de conexão: ${error.message}`);
    }
  }
  
  console.log('\n🔍 TESTE CONCLUÍDO');
}

testAPIDirect();