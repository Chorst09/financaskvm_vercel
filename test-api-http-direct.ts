async function testAPIHTTP() {
  try {
    console.log('🌐 Testando API HTTP diretamente...');
    
    // Primeiro, vamos tentar fazer login para obter uma sessão
    console.log('🔐 Fazendo login...');
    
    const loginResponse = await fetch('http://localhost:3003/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'teste@financaszen.com.br',
        password: 'teste123'
      })
    });
    
    console.log('Login response status:', loginResponse.status);
    
    // Tentar obter a sessão
    const sessionResponse = await fetch('http://localhost:3003/api/auth/session', {
      method: 'GET',
      credentials: 'include'
    });
    
    const session = await sessionResponse.json();
    console.log('Sessão:', session);
    
    if (!session.user) {
      console.log('❌ Não foi possível obter sessão válida');
      return;
    }
    
    // Agora testar a API de previsões
    console.log('📤 Testando criação de previsão via API...');
    
    const testData = {
      description: 'TESTE API HTTP - ' + new Date().toLocaleTimeString(),
      amount: -75.00,
      type: 'expense',
      category: 'Teste API',
      date: new Date().toISOString(),
      isFixed: false
    };
    
    console.log('📝 Dados para enviar:', testData);
    
    const createResponse = await fetch('http://localhost:3003/api/forecasts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(testData)
    });
    
    console.log('Status da criação:', createResponse.status);
    
    const result = await createResponse.json();
    console.log('Resultado:', result);
    
    if (createResponse.ok) {
      console.log('✅ Previsão criada via API com sucesso!');
    } else {
      console.log('❌ Erro na API:', result);
    }
    
  } catch (error) {
    console.error('❌ Erro no teste HTTP:', error);
  }
}

testAPIHTTP();