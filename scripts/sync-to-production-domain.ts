#!/usr/bin/env npx tsx

/**
 * Script para sincronizar dados do banco local com o domínio de produção
 * www.financaszen.com.br
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PRODUCTION_DOMAIN = 'https://www.financaszen.com.br';
const USER_EMAIL = 'chorstconsult@gmail.com';

interface SyncStats {
  vehicles: number;
  vehicleExpenses: number;
  forecastItems: number;
  financialGoals: number;
  renovations: number;
  bankAccounts: number;
  creditCards: number;
  transactions: number;
  categories: number;
  total: number;
}

async function exportUserData(userEmail: string) {
  console.log(`🔍 Coletando dados para ${userEmail}...`);

  try {
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    if (!user) {
      throw new Error(`Usuário ${userEmail} não encontrado`);
    }

    console.log(`👤 Usuário encontrado: ${user.name} (${user.email})`);

    // Coletar todos os dados do usuário
    const [
      vehicles,
      vehicleExpenses,
      forecastItems,
      financialGoals,
      renovations,
      bankAccounts,
      creditCards,
      transactions,
      categories
    ] = await Promise.all([
      prisma.vehicle.findMany({ where: { userId: user.id } }),
      prisma.vehicleExpense.findMany({ where: { userId: user.id } }),
      prisma.forecastItem.findMany({ where: { userId: user.id } }),
      prisma.financialGoal.findMany({ where: { userId: user.id } }),
      prisma.renovation.findMany({ where: { userId: user.id } }),
      prisma.bankAccount.findMany({ where: { userId: user.id } }),
      prisma.creditCard.findMany({ where: { userId: user.id } }),
      prisma.transaction.findMany({ where: { userId: user.id } }),
      prisma.category.findMany({ where: { userId: user.id } })
    ]);

    const exportData = {
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        licenseStatus: user.licenseStatus
      },
      vehicles,
      vehicleExpenses,
      forecastItems,
      financialGoals,
      renovations,
      bankAccounts,
      creditCards,
      transactions,
      categories,
      exportDate: new Date().toISOString(),
      exportSource: 'local-database'
    };

    const stats: SyncStats = {
      vehicles: vehicles.length,
      vehicleExpenses: vehicleExpenses.length,
      forecastItems: forecastItems.length,
      financialGoals: financialGoals.length,
      renovations: renovations.length,
      bankAccounts: bankAccounts.length,
      creditCards: creditCards.length,
      transactions: transactions.length,
      categories: categories.length,
      total: vehicles.length + vehicleExpenses.length + forecastItems.length + 
             financialGoals.length + renovations.length + bankAccounts.length + 
             creditCards.length + transactions.length + categories.length
    };

    console.log('\n📊 Dados coletados:');
    console.log(`  🚗 Veículos: ${stats.vehicles}`);
    console.log(`  ⛽ Despesas de veículos: ${stats.vehicleExpenses}`);
    console.log(`  📊 Previsões: ${stats.forecastItems}`);
    console.log(`  🎯 Metas financeiras: ${stats.financialGoals}`);
    console.log(`  🏠 Reformas: ${stats.renovations}`);
    console.log(`  🏦 Contas bancárias: ${stats.bankAccounts}`);
    console.log(`  💳 Cartões de crédito: ${stats.creditCards}`);
    console.log(`  💰 Transações: ${stats.transactions}`);
    console.log(`  🏷️ Categorias: ${stats.categories}`);
    console.log(`  📊 Total: ${stats.total} itens`);

    return { exportData, stats };

  } catch (error) {
    console.error('❌ Erro ao coletar dados:', error);
    throw error;
  }
}

async function syncToProduction(exportData: any) {
  console.log(`\n🚀 Sincronizando com ${PRODUCTION_DOMAIN}...`);

  try {
    // Fazer login primeiro para obter token de autenticação
    console.log('🔐 Fazendo login...');
    
    const loginResponse = await fetch(`${PRODUCTION_DOMAIN}/api/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: USER_EMAIL,
        password: 'Chorst@2025' // Senha conhecida
      })
    });

    if (!loginResponse.ok) {
      throw new Error(`Erro no login: ${loginResponse.status} ${loginResponse.statusText}`);
    }

    console.log('✅ Login realizado com sucesso');

    // Enviar dados para importação
    console.log('📤 Enviando dados para importação...');
    
    const importResponse = await fetch(`${PRODUCTION_DOMAIN}/api/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': loginResponse.headers.get('set-cookie') || ''
      },
      body: JSON.stringify(exportData)
    });

    if (!importResponse.ok) {
      const errorText = await importResponse.text();
      throw new Error(`Erro na importação: ${importResponse.status} ${importResponse.statusText}\n${errorText}`);
    }

    const result = await importResponse.json();
    console.log('✅ Dados sincronizados com sucesso!');
    console.log('📊 Resultado da importação:', result);

    return result;

  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
    throw error;
  }
}

async function main() {
  console.log('🔄 Iniciando sincronização com domínio de produção...\n');

  try {
    // 1. Exportar dados do banco local
    const { exportData, stats } = await exportUserData(USER_EMAIL);

    // 2. Salvar backup local antes da sincronização
    const backupFileName = `backup-sync-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    const fs = await import('fs');
    fs.writeFileSync(backupFileName, JSON.stringify(exportData, null, 2));
    console.log(`💾 Backup salvo em: ${backupFileName}`);

    // 3. Sincronizar com produção
    const result = await syncToProduction(exportData);

    console.log('\n✅ SINCRONIZAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log(`📊 ${stats.total} itens sincronizados com ${PRODUCTION_DOMAIN}`);
    console.log(`💾 Backup local salvo em: ${backupFileName}`);

  } catch (error) {
    console.error('\n❌ ERRO NA SINCRONIZAÇÃO:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  main();
}

export { exportUserData, syncToProduction };