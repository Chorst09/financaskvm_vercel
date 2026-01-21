// SCRIPT DE MIGRAÇÃO DIRETA PARA O BANCO DE DADOS
// Execute no console (F12) da aplicação

console.log('🚀 INICIANDO MIGRAÇÃO PARA BANCO DE DADOS');
console.log('==========================================\n');

async function migrateToDatabase() {
  try {
    // 1. Verificar dados no localStorage
    console.log('🔍 1. Verificando dados no localStorage...');
    
    const keys = {
      vehicles: 'financasZenVehicles',
      forecastItems: 'financasZenForecastItems', 
      vehicleExpenses: 'financasZenVehicleExpenses',
      scheduledMaintenances: 'financasZenScheduledMaintenances'
    };
    
    const data = {};
    let totalItems = 0;
    
    Object.entries(keys).forEach(([type, key]) => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            data[type] = parsed;
            totalItems += parsed.length;
            console.log(`   ✅ ${type}: ${parsed.length} itens`);
          }
        } catch (e) {
          console.log(`   ❌ Erro ao ler ${key}:`, e);
        }
      } else {
        console.log(`   ⚠️ ${type}: não encontrado`);
      }
    });
    
    if (totalItems === 0) {
      console.log('\n❌ Nenhum dado encontrado para migrar!');
      return;
    }
    
    console.log(`\n📊 Total de itens encontrados: ${totalItems}`);
    
    // 2. Enviar para API de migração
    console.log('\n🔄 2. Enviando dados para o banco...');
    
    const response = await fetch('/api/migrate-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || `HTTP ${response.status}`);
    }
    
    // 3. Mostrar resultados
    console.log('\n🎉 3. MIGRAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('=====================================');
    console.log(`✅ Veículos migrados: ${result.results.vehicles}`);
    console.log(`✅ Previsões migradas: ${result.results.forecastItems}`);
    console.log(`✅ Despesas migradas: ${result.results.vehicleExpenses}`);
    console.log(`✅ Manutenções migradas: ${result.results.scheduledMaintenances}`);
    console.log(`📊 Total migrado: ${result.migratedCount} itens`);
    
    if (result.results.errors && result.results.errors.length > 0) {
      console.log('\n⚠️ AVISOS:');
      result.results.errors.forEach(error => {
        console.log(`   - ${error}`);
      });
    }
    
    console.log('\n🔄 PRÓXIMO PASSO: Recarregue a página (F5) para ver os dados!');
    console.log('Os dados agora estão seguros no banco de dados Neon.');
    
    return result;
    
  } catch (error) {
    console.error('\n❌ ERRO NA MIGRAÇÃO:', error);
    console.log('\n🛡️ SEUS DADOS ESTÃO SEGUROS!');
    console.log('Os dados permanecem no localStorage e não foram alterados.');
    
    if (error.message.includes('401')) {
      console.log('\n💡 SOLUÇÃO: Faça login novamente e tente outra vez.');
    } else if (error.message.includes('404')) {
      console.log('\n💡 SOLUÇÃO: A API ainda não foi deployada. Aguarde alguns minutos.');
    } else {
      console.log('\n💡 SOLUÇÃO: Tente novamente em alguns minutos.');
    }
    
    throw error;
  }
}

// Executar migração
console.log('⏳ Iniciando em 2 segundos...\n');
setTimeout(() => {
  migrateToDatabase().then(result => {
    console.log('\n✅ Migração finalizada com sucesso!');
  }).catch(error => {
    console.log('\n❌ Migração falhou, mas seus dados estão seguros.');
  });
}, 2000);