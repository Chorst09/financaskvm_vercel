/**
 * Script para testar a API de veículos localmente
 * Execute: npx tsx SCRIPTS/test-local-vehicles-api.ts
 */

async function testLocalVehiclesAPI() {
  console.log('🚗 Testando API de Veículos Localmente...\n');

  const baseUrl = 'http://localhost:3000';

  try {
    // 1. Testar GET sem autenticação (deve dar erro 401 ou 500)
    console.log('1. Testando GET /api/vehicles (sem auth)...');
    try {
      const getResponse = await fetch(`${baseUrl}/api/vehicles`);
      console.log(`Status: ${getResponse.status}`);
      const getData = await getResponse.text();
      console.log('Response:', getData);
    } catch (error) {
      console.log('Erro:', error.message);
    }
    console.log();

    // 2. Testar POST sem autenticação (deve dar erro 401)
    console.log('2. Testando POST /api/vehicles (sem auth)...');
    try {
      const postResponse = await fetch(`${baseUrl}/api/vehicles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Teste Veículo',
          brand: 'Toyota',
          model: 'Corolla',
          year: 2020,
        })
      });
      console.log(`Status: ${postResponse.status}`);
      const postData = await postResponse.text();
      console.log('Response:', postData);
    } catch (error) {
      console.log('Erro:', error.message);
    }
    console.log();

    // 3. Testar endpoint de sessão
    console.log('3. Testando /api/auth/session...');
    try {
      const sessionResponse = await fetch(`${baseUrl}/api/auth/session`);
      console.log(`Status: ${sessionResponse.status}`);
      const sessionData = await sessionResponse.text();
      console.log('Response:', sessionData);
    } catch (error) {
      console.log('Erro:', error.message);
    }
    console.log();

    // 4. Testar endpoint de health
    console.log('4. Testando /api/health...');
    try {
      const healthResponse = await fetch(`${baseUrl}/api/health`);
      console.log(`Status: ${healthResponse.status}`);
      const healthData = await healthResponse.text();
      console.log('Response:', healthData);
    } catch (error) {
      console.log('Erro:', error.message);
    }
    console.log();

    console.log('✅ Teste básico concluído!');
    console.log('\n📝 Para testar com autenticação:');
    console.log('1. Abra http://localhost:3000 no navegador');
    console.log('2. Faça login no sistema');
    console.log('3. Abra SCRIPTS/test-vehicles-with-auth.html');
    console.log('4. Execute os testes com sessão ativa');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  }
}

// Executar teste
testLocalVehiclesAPI();