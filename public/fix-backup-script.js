// Script de Correção de Backup - Finanças Zen
// Execute este script no console do navegador (F12)

console.log('🔧 Iniciando correção automática de backup...');

function fixBackupData() {
    console.log('🔍 Executando diagnóstico...');
    
    const expectedKeys = [
        'financasZenVehicles',
        'financasZenForecastItems', 
        'financasZenVehicleExpenses',
        'financasZenScheduledMaintenances',
        'financasZenFinancialGoals',
        'financasZenRenovations'
    ];

    // 1. Migrar chaves antigas
    console.log('🔄 Migrando chaves antigas...');
    const keyMigrations = {
        'vehicles': 'financasZenVehicles',
        'forecastItems': 'financasZenForecastItems',
        'vehicleExpenses': 'financasZenVehicleExpenses',
        'scheduledMaintenances': 'financasZenScheduledMaintenances',
        'financialGoals': 'financasZenFinancialGoals',
        'renovations': 'financasZenRenovations',
        'financasEmMaosVehicles': 'financasZenVehicles',
        'financasEmMaosForecastItems': 'financasZenForecastItems',
        'financasEmMaosVehicleExpenses': 'financasZenVehicleExpenses',
        'financasEmMaosScheduledMaintenances': 'financasZenScheduledMaintenances',
        'financasEmMaosFinancialGoals': 'financasZenFinancialGoals',
        'financasEmMaosRenovations': 'financasZenRenovations'
    };

    let migratedCount = 0;
    Object.entries(keyMigrations).forEach(([oldKey, newKey]) => {
        const data = localStorage.getItem(oldKey);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                const existingData = localStorage.getItem(newKey);
                
                if (!existingData || existingData === '[]' || existingData === '{}') {
                    localStorage.setItem(newKey, data);
                    console.log(`✅ Migrado: ${oldKey} → ${newKey}`);
                    migratedCount++;
                } else {
                    console.log(`⚠️ ${newKey} já existe, mantendo dados atuais`);
                }
                
                localStorage.removeItem(oldKey);
            } catch (e) {
                console.error(`❌ Erro ao migrar ${oldKey}:`, e);
            }
        }
    });

    // 2. Normalizar estruturas
    console.log('📐 Normalizando estruturas...');
    let normalizedCount = 0;
    expectedKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                
                if (!Array.isArray(parsed)) {
                    if (typeof parsed === 'object' && parsed !== null) {
                        const arrayData = Object.values(parsed);
                        localStorage.setItem(key, JSON.stringify(arrayData));
                        console.log(`📐 ${key}: convertido objeto para array (${arrayData.length} itens)`);
                        normalizedCount++;
                    } else {
                        localStorage.setItem(key, JSON.stringify([]));
                        console.log(`📐 ${key}: criado array vazio`);
                        normalizedCount++;
                    }
                } else {
                    const validItems = parsed.filter(item => item && typeof item === 'object' && item.id);
                    if (validItems.length !== parsed.length) {
                        localStorage.setItem(key, JSON.stringify(validItems));
                        console.log(`📐 ${key}: removidos ${parsed.length - validItems.length} itens inválidos`);
                        normalizedCount++;
                    }
                }
            } catch (e) {
                localStorage.setItem(key, JSON.stringify([]));
                console.log(`📐 ${key}: JSON inválido, criado array vazio`);
                normalizedCount++;
            }
        }
    });

    // 3. Verificar resultado
    console.log('📊 Verificando resultado...');
    let totalItems = 0;
    expectedKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    totalItems += parsed.length;
                    console.log(`✅ ${key}: ${parsed.length} itens`);
                }
            } catch (e) {
                console.error(`❌ ${key}: erro ao verificar`);
            }
        } else {
            console.log(`⚠️ ${key}: não encontrada`);
        }
    });

    // 4. Resultado final
    console.log('\n🎉 CORREÇÃO CONCLUÍDA!');
    console.log(`📊 Resumo:`);
    console.log(`   - ${migratedCount} chaves migradas`);
    console.log(`   - ${normalizedCount} estruturas normalizadas`);
    console.log(`   - ${totalItems} itens totais encontrados`);
    
    if (totalItems > 0) {
        console.log('\n✅ SUCESSO! Dados encontrados.');
        console.log('🔄 Recarregue a página (F5) para ver os dados na aplicação.');
        
        // Mostrar alerta para o usuário
        alert(`🎉 Correção concluída!\n\n📊 Resultado:\n- ${migratedCount} chaves migradas\n- ${normalizedCount} estruturas corrigidas\n- ${totalItems} itens encontrados\n\n🔄 Recarregue a página (F5) para ver os dados!`);
        
        return true;
    } else {
        console.log('\n❌ PROBLEMA: Nenhum dado encontrado.');
        console.log('💡 Você precisa restaurar o backup novamente.');
        
        alert('❌ Nenhum dado encontrado!\n\nVocê precisa restaurar o backup novamente usando a ferramenta de restauração.');
        
        return false;
    }
}

// Executar automaticamente
fixBackupData();