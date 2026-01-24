import fetch from 'node-fetch';

async function testBackupAPI() {
  try {
    console.log('🧪 Testando API de backup diretamente...\n');
    
    // Simular uma requisição à API
    const response = await fetch('http://localhost:3000/api/backup/export', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('📥 Status:', response.status);
    console.log('📥 Headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const error = await response.json();
      console.log('❌ Erro:', error);
      return;
    }

    const text = await response.text();
    console.log('\n📄 Tamanho da resposta:', text.length, 'caracteres');
    
    try {
      const data = JSON.parse(text);
      console.log('\n📊 Estrutura do backup:');
      console.log('   Keys:', Object.keys(data));
      
      if (data.stats) {
        console.log('\n📈 Estatísticas:');
        console.log(JSON.stringify(data.stats, null, 2));
      }
      
      if (data.metadata) {
        console.log('\n📝 Metadados:');
        console.log(JSON.stringify(data.metadata, null, 2));
      }
      
      // Verificar se tem dados
      const hasData = Object.keys(data).some(key => {
        if (Array.isArray(data[key])) {
          return data[key].length > 0;
        }
        return false;
      });
      
      if (hasData) {
        console.log('\n✅ Backup contém dados!');
      } else {
        console.log('\n⚠️  Backup está vazio!');
      }
      
    } catch (parseError) {
      console.log('❌ Erro ao fazer parse do JSON:', parseError);
      console.log('📄 Primeiros 500 caracteres:', text.substring(0, 500));
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  }
}

testBackupAPI();
