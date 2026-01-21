import { NextRequest } from 'next/server';

// Simular uma requisição para a API
async function testForecastAPI() {
  try {
    console.log('🔍 Testando API de previsões...');
    
    // Testar GET primeiro
    console.log('📥 Testando GET /api/forecasts...');
    const getResponse = await fetch('http://localhost:3003/api/forecasts', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    console.log('Status GET:', getResponse.status);
    const getData = await getResponse.json();
    console.log('Resposta GET:', getData);
    
    // Testar POST
    console.log('\n📤 Testando POST /api/forecasts...');
    const testData = {
      description: 'Teste API Direto',
      amount: -200.00,
      type: 'expense',
      category: 'Teste API',
      date: new Date().toISOString(),
      isFixed: false
    };
    
    const postResponse = await fetch('http://localhost:3003/api/forecasts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });
    
    console.log('Status POST:', postResponse.status);
    const postData = await postResponse.json();
    console.log('Resposta POST:', postData);
    
  } catch (error) {
    console.error('❌ Erro no teste da API:', error);
  }
}

testForecastAPI();