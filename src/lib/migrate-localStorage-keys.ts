// Migração de chaves do localStorage após mudança de nome da aplicação

export function migrateLocalStorageKeys() {
  if (typeof window === 'undefined') return;

  console.log('🔄 Iniciando migração de chaves do localStorage...');

  // Mapeamento de chaves antigas para novas
  const keyMigrations = {
    // Chaves antigas (Finanças em Mãos) → Chaves novas (Finanças Zen)
    'financasEmMaosVehicles': 'financasZenVehicles',
    'financasEmMaosForecastItems': 'financasZenForecastItems',
    'financasEmMaosVehicleExpenses': 'financasZenVehicleExpenses',
    'financasEmMaosScheduledMaintenances': 'financasZenScheduledMaintenances',
    'financasEmMaosBankAccounts': 'financasZenBankAccounts',
    'financasEmMaosCreditCards': 'financasZenCreditCards',
    'financasEmMaosTransactions': 'financasZenTransactions',
    'financasEmMaosCategories': 'financasZenCategories',
    'financasEmMaosFinancialGoals': 'financasZenFinancialGoals',
    'financasEmMaosInvestments': 'financasZenInvestments',
    'financasEmMaosTravels': 'financasZenTravels',
    'financasEmMaosRenovations': 'financasZenRenovations',
    
    // Possíveis variações
    'financas-em-maos-vehicles': 'financasZenVehicles',
    'financas-em-maos-forecast-items': 'financasZenForecastItems',
    'financas_em_maos_vehicles': 'financasZenVehicles',
    'financas_em_maos_forecast_items': 'financasZenForecastItems',
  };

  let migratedCount = 0;
  let foundData = false;

  // Verificar todas as chaves do localStorage
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;

    // Verificar se é uma chave antiga que precisa ser migrada
    const newKey = keyMigrations[key];
    if (newKey) {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          // Verificar se os dados são válidos
          const parsedData = JSON.parse(data);
          
          // Verificar se a nova chave já existe
          const existingData = localStorage.getItem(newKey);
          if (!existingData || existingData === '[]' || existingData === '{}') {
            // Migrar dados para a nova chave
            localStorage.setItem(newKey, data);
            console.log(`✅ Migrado: ${key} → ${newKey} (${Array.isArray(parsedData) ? parsedData.length : 'N/A'} itens)`);
            migratedCount++;
            foundData = true;
          } else {
            console.log(`⚠️ Chave ${newKey} já existe, mantendo dados atuais`);
          }
          
          // Remover chave antiga após migração bem-sucedida
          localStorage.removeItem(key);
          
        } catch (error) {
          console.error(`❌ Erro ao migrar ${key}:`, error);
        }
      }
    }
  }

  // Verificar também chaves que podem ter sido criadas durante o backup/restore
  const possibleOldKeys = [
    'vehicles', 'forecastItems', 'vehicleExpenses', 'scheduledMaintenances',
    'bankAccounts', 'creditCards', 'transactions', 'categories'
  ];

  possibleOldKeys.forEach(oldKey => {
    const data = localStorage.getItem(oldKey);
    if (data) {
      try {
        const parsedData = JSON.parse(data);
        if (Array.isArray(parsedData) && parsedData.length > 0) {
          const newKey = `financasZen${oldKey.charAt(0).toUpperCase() + oldKey.slice(1)}`;
          const existingData = localStorage.getItem(newKey);
          
          if (!existingData || existingData === '[]') {
            localStorage.setItem(newKey, data);
            console.log(`✅ Migrado: ${oldKey} → ${newKey} (${parsedData.length} itens)`);
            migratedCount++;
            foundData = true;
          }
          
          localStorage.removeItem(oldKey);
        }
      } catch (error) {
        console.error(`❌ Erro ao migrar ${oldKey}:`, error);
      }
    }
  });

  if (foundData) {
    console.log(`🎉 Migração concluída! ${migratedCount} chaves migradas.`);
    console.log('🔄 Recarregando página para aplicar mudanças...');
    
    // Recarregar a página para que os hooks peguem os dados migrados
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } else {
    console.log('ℹ️ Nenhuma chave antiga encontrada para migrar.');
  }

  return { migratedCount, foundData };
}

// Função para verificar se há dados antigos sem migrar
export function checkForOldData() {
  if (typeof window === 'undefined') return false;

  const oldKeys = [
    'financasEmMaosVehicles',
    'financasEmMaosForecastItems',
    'vehicles',
    'forecastItems'
  ];

  return oldKeys.some(key => {
    const data = localStorage.getItem(key);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) && parsed.length > 0;
      } catch {
        return false;
      }
    }
    return false;
  });
}