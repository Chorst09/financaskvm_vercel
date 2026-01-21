// Script para executar no console do navegador para migrar dados do localStorage
// Execute este código no console (F12) da aplicação

console.log('🔄 MIGRAÇÃO MANUAL DE DADOS DO LOCALSTORAGE');
console.log('==========================================\n');

// Função de migração
function migrateLocalStorageKeys() {
  console.log('🔍 Verificando dados antigos...\n');

  // Mapeamento de chaves antigas para novas
  const keyMigrations = {
    'financasEmMaosVehicles': 'financasZenVehicles',
    'financasEmMaosForecastItems': 'financasZenForecastItems',
    'financasEmMaosVehicleExpenses': 'financasZenVehicleExpenses',
    'financasEmMaosScheduledMaintenances': 'financasZenScheduledMaintenances',
    'vehicles': 'financasZenVehicles',
    'forecastItems': 'financasZenForecastItems',
    'vehicleExpenses': 'financasZenVehicleExpenses',
    'scheduledMaintenances': 'financasZenScheduledMaintenances'
  };

  let migratedCount = 0;
  let foundData = false;

  // Verificar todas as chaves do localStorage
  Object.keys(localStorage).forEach(key => {
    const newKey = keyMigrations[key];
    if (newKey) {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsedData = JSON.parse(data);
          
          // Verificar se a nova chave já existe
          const existingData = localStorage.getItem(newKey);
          if (!existingData || existingData === '[]' || existingData === '{}') {
            // Migrar dados para a nova chave
            localStorage.setItem(newKey, data);
            console.log(`✅ Migrado: ${key} → ${newKey}`);
            console.log(`   📊 Dados: ${Array.isArray(parsedData) ? parsedData.length + ' itens' : 'objeto'}`);
            migratedCount++;
            foundData = true;
          } else {
            console.log(`⚠️ Chave ${newKey} já existe, mantendo dados atuais`);
          }
          
          // Remover chave antiga
          localStorage.removeItem(key);
          
        } catch (error) {
          console.error(`❌ Erro ao migrar ${key}:`, error);
        }
      }
    }
  });

  // Verificar dados específicos que podem ter vindo do backup
  const backupKeys = ['vehicles', 'forecastItems', 'vehicleExpenses', 'scheduledMaintenances'];
  
  backupKeys.forEach(key => {
    const data = localStorage.getItem(key);
    if (data) {
      try {
        const parsedData = JSON.parse(data);
        if (Array.isArray(parsedData) && parsedData.length > 0) {
          const newKey = `financasZen${key.charAt(0).toUpperCase() + key.slice(1)}`;
          const existingData = localStorage.getItem(newKey);
          
          if (!existingData || existingData === '[]') {
            localStorage.setItem(newKey, data);
            console.log(`✅ Migrado do backup: ${key} → ${newKey}`);
            console.log(`   📊 ${parsedData.length} itens encontrados`);
            migratedCount++;
            foundData = true;
          }
          
          localStorage.removeItem(key);
        }
      } catch (error) {
        console.error(`❌ Erro ao migrar ${key}:`, error);
      }
    }
  });

  console.log('\n' + '='.repeat(50));
  
  if (foundData) {
    console.log(`🎉 MIGRAÇÃO CONCLUÍDA!`);
    console.log(`📊 ${migratedCount} chaves migradas com sucesso`);
    console.log('\n🔄 Recarregue a página (F5) para ver os dados!');
    
    // Mostrar dados migrados
    console.log('\n📋 DADOS MIGRADOS:');
    const newKeys = ['financasZenVehicles', 'financasZenForecastItems'];
    newKeys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          console.log(`   ${key}: ${Array.isArray(parsed) ? parsed.length + ' itens' : 'dados encontrados'}`);
        } catch (e) {
          console.log(`   ${key}: dados corrompidos`);
        }
      }
    });
    
  } else {
    console.log('ℹ️ Nenhum dado antigo encontrado para migrar');
    
    // Verificar se já existem dados nas chaves novas
    console.log('\n🔍 VERIFICANDO DADOS ATUAIS:');
    const currentKeys = ['financasZenVehicles', 'financasZenForecastItems'];
    currentKeys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          console.log(`   ${key}: ${Array.isArray(parsed) ? parsed.length + ' itens' : 'dados encontrados'}`);
        } catch (e) {
          console.log(`   ${key}: dados corrompidos`);
        }
      } else {
        console.log(`   ${key}: vazio`);
      }
    });
  }

  return { migratedCount, foundData };
}

// Executar migração
const result = migrateLocalStorageKeys();

if (result.foundData) {
  console.log('\n🚀 PRÓXIMO PASSO: Recarregue a página (F5) para ver seus dados!');
} else {
  console.log('\n💡 Se você acabou de restaurar um backup, tente:');
  console.log('   1. Restaurar o backup novamente');
  console.log('   2. Executar este script imediatamente após');
  console.log('   3. Recarregar a página');
}