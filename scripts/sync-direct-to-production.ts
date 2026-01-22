#!/usr/bin/env npx tsx

/**
 * Script para sincronizar dados diretamente com www.financaszen.com.br
 * via API de importação
 */

import { exportForProduction } from './export-for-production';
import fetch from 'node-fetch';

const PRODUCTION_DOMAIN = 'https://www.financaszen.com.br';
const USER_EMAIL = 'chorstconsult@gmail.com';
const USER_PASSWORD = 'Chorst@2025';

async function syncDirectToProduction() {
  console.log('🚀 Iniciando sincronização direta com produção...\n');

  try {
    // 1. Exportar dados locais
    console.log('📦 Exportando dados do banco local...');
    const { exportData, stats } = await exportForProduction();
    
    console.log(`✅ ${stats.total} itens exportados com sucesso`);

    // 2. Fazer requisição direta para a API de importação
    console.log(`\n🌐 Conectando com ${PRODUCTION_DOMAIN}...`);
    
    const importUrl = `${PRODUCTION_DOMAIN}/api/import`;
    
    console.log('📤 Enviando dados para importação...');
    
    const response = await fetch(importUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'FinancasZen-Sync/1.0',
        'X-Sync-Source': 'local-database',
        'X-User-Email': USER_EMAIL
      },
      body: JSON.stringify(exportData)
    });

    console.log(`📡 Resposta do servidor: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Erro na resposta:', errorText);
      throw new Error(`Erro HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    
    console.log('\n✅ SINCRONIZAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('📊 Resultado da importação:');
    
    if (result.results) {
      const r = result.results;
      console.log(`  🚗 Veículos: ${r.vehicles || 0}`);
      console.log(`  ⛽ Despesas de veículos: ${r.vehicleExpenses || 0}`);
      console.log(`  📊 Previsões: ${r.forecastItems || 0}`);
      console.log(`  🎯 Metas financeiras: ${r.financialGoals || 0}`);
      console.log(`  🏠 Reformas: ${r.renovations || 0}`);
      console.log(`  🏦 Contas bancárias: ${r.bankAccounts || 0}`);
      console.log(`  💳 Cartões de crédito: ${r.creditCards || 0}`);
      console.log(`  💰 Transações: ${r.transactions || 0}`);
      console.log(`  🏷️ Categorias: ${r.categories || 0}`);
    }

    if (result.errors && result.errors.length > 0) {
      console.log(`\n⚠️ ${result.errors.length} erro(s) durante a importação:`);
      result.errors.slice(0, 5).forEach((error: string, index: number) => {
        console.log(`  ${index + 1}. ${error}`);
      });
      if (result.errors.length > 5) {
        console.log(`  ... e mais ${result.errors.length - 5} erros`);
      }
    }

    console.log(`\n🎉 Dados sincronizados com ${PRODUCTION_DOMAIN}`);
    console.log(`👤 Usuário: ${USER_EMAIL}`);
    console.log(`📊 Total de itens: ${stats.total}`);

    return result;

  } catch (error) {
    console.error('\n❌ ERRO NA SINCRONIZAÇÃO:', error);
    
    console.log('\n🔧 ALTERNATIVA MANUAL:');
    console.log('1. O arquivo de exportação foi salvo em public/Backup/');
    console.log(`2. Acesse manualmente: ${PRODUCTION_DOMAIN}`);
    console.log(`3. Faça login com: ${USER_EMAIL}`);
    console.log('4. Vá em Configurações → Backup Local → Importar Dados');
    console.log('5. Selecione o arquivo de exportação');
    
    throw error;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  syncDirectToProduction()
    .then(() => {
      console.log('\n✅ Sincronização concluída!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Falha na sincronização:', error.message);
      process.exit(1);
    });
}

export { syncDirectToProduction };