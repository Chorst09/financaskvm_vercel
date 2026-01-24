import fetch from 'node-fetch';

async function testSessionAPI() {
  console.log('🔍 Testando API de Sessão\n');
  console.log('='.repeat(50));
  
  try {
    console.log('\n📡 Fazendo requisição para /api/auth/session...');
    
    const response = await fetch('http://localhost:3003/api/auth/session');
    
    console.log(`📥 Status: ${response.status}`);
    
    if (!response.ok) {
      console.log('❌ Erro na requisição');
      return;
    }
    
    const session = await response.json();
    
    console.log('\n📋 Resposta da API:');
    console.log(JSON.stringify(session, null, 2));
    
    if (!session || !session.user) {
      console.log('\n❌ NENHUMA SESSÃO ATIVA');
      console.log('   Você não está logado no navegador.');
      console.log('');
      console.log('🔧 SOLUÇÃO:');
      console.log('   1. Abra: http://localhost:3003');
      console.log('   2. Faça login com: chorstconsult@gmail.com');
      console.log('   3. Execute este script novamente');
    } else {
      console.log('\n✅ SESSÃO ATIVA ENCONTRADA!');
      console.log(`   Email: ${session.user.email}`);
      console.log(`   Nome: ${session.user.name}`);
      console.log(`   ID: ${session.user.id || 'não disponível'}`);
      
      if (session.user.email === 'chorstconsult@gmail.com') {
        console.log('\n✅ USUÁRIO CORRETO!');
        console.log('   Este é o usuário com 346 itens de dados.');
        console.log('');
        console.log('🎯 PRÓXIMO PASSO:');
        console.log('   Teste o backup em: http://localhost:3003/test-database-backup.html');
      } else {
        console.log('\n⚠️  USUÁRIO ERRADO!');
        console.log(`   Logado: ${session.user.email}`);
        console.log('   Esperado: chorstconsult@gmail.com');
        console.log('');
        console.log('🔧 SOLUÇÃO:');
        console.log('   1. Faça logout');
        console.log('   2. Faça login com: chorstconsult@gmail.com');
      }
    }
    
  } catch (error) {
    console.error('\n❌ ERRO:', error);
    console.error('\n💡 Verifique se:');
    console.error('   - O servidor está rodando (npm run dev)');
    console.error('   - A porta 3003 está acessível');
  }
}

testSessionAPI();
