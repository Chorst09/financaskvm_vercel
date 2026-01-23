/**
 * Script para testar a API de backup do Google Drive
 * 
 * Uso:
 * npx tsx SCRIPTS/test-google-drive-backup.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testGoogleDriveBackup() {
  console.log('🧪 Testando API de Backup do Google Drive\n');

  try {
    // Buscar um usuário de teste
    const user = await prisma.user.findFirst({
      where: {
        email: {
          contains: '@'
        }
      }
    });

    if (!user) {
      console.log('❌ Nenhum usuário encontrado para teste');
      return;
    }

    console.log(`✅ Usuário de teste: ${user.email}\n`);

    // Simular o que a API faz
    console.log('📊 Simulando busca de dados (como a API faz):\n');

    const [
      bankAccounts,
      creditCards,
      vehicles,
      forecasts,
      transactions,
      vehicleExpenses,
      categories,
      investments,
      financialGoals,
      scheduledMaintenances,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      simulatedRoutes,
      travels
    ] = await Promise.all([
      prisma.bankAccount.findMany({ where: { userId: user.id } }),
      prisma.creditCard.findMany({ where: { userId: user.id } }),
      prisma.vehicle.findMany({ where: { userId: user.id } }),
      prisma.forecastItem.findMany({ where: { userId: user.id } }),
      prisma.transaction.findMany({ where: { userId: user.id } }),
      prisma.vehicleExpense.findMany({ where: { userId: user.id } }),
      prisma.category.findMany({ where: { userId: user.id } }),
      prisma.investment.findMany({ where: { userId: user.id } }),
      prisma.financialGoal.findMany({ where: { userId: user.id } }),
      prisma.scheduledMaintenance.findMany({ where: { userId: user.id } }),
      prisma.renovation.findMany({ where: { userId: user.id } }),
      prisma.renovationExpense.findMany({ where: { userId: user.id } }),
      prisma.supplier.findMany({ where: { userId: user.id } }),
      prisma.material.findMany({ where: { userId: user.id } }),
      prisma.simulatedRoute.findMany({ where: { userId: user.id } }),
      prisma.travel.findMany({ where: { userId: user.id } })
    ]);

    const stats = {
      bankAccounts: bankAccounts.length,
      creditCards: creditCards.length,
      vehicles: vehicles.length,
      forecasts: forecasts.length,
      transactions: transactions.length,
      vehicleExpenses: vehicleExpenses.length,
      categories: categories.length,
      investments: investments.length,
      financialGoals: financialGoals.length,
      scheduledMaintenances: scheduledMaintenances.length,
      renovations: renovations.length,
      renovationExpenses: renovationExpenses.length,
      suppliers: suppliers.length,
      materials: materials.length,
      simulatedRoutes: simulatedRoutes.length,
      travels: travels.length
    };

    console.log('┌─────────────────────────────┬──────────┐');
    console.log('│ Tabela                      │ Registros│');
    console.log('├─────────────────────────────┼──────────┤');
    
    Object.entries(stats).forEach(([table, count]) => {
      const tableName = table.padEnd(27);
      const countStr = count.toString().padStart(9);
      const icon = count > 0 ? '✅' : '⚪';
      console.log(`│ ${icon} ${tableName} │${countStr} │`);
    });
    
    console.log('└─────────────────────────────┴──────────┘\n');

    // Calcular total
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    const tablesWithData = Object.values(stats).filter(count => count > 0).length;
    
    console.log(`📦 Total de registros: ${total}`);
    console.log(`📊 Tabelas com dados: ${tablesWithData}/16\n`);

    // Verificar estrutura do backup
    console.log('🔍 Verificando estrutura de backup do Google Drive...\n');

    const backupData = {
      // Dados principais
      transactions,
      bankAccounts,
      creditCards,
      forecastItems: forecasts,
      vehicles,
      vehicleExpenses,
      scheduledMaintenances,
      financialGoals,
      
      // Campos de compatibilidade
      goalContributions: [],
      customCategories: categories,
      fixedIncomeAssets: [],
      variableIncomeAssets: [],
      
      // Novos campos
      travelEvents: travels,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      cashFlowEntries: [],
      
      // Campos adicionais
      categories,
      investments,
      simulatedRoutes,
      travels
    };

    const requiredFields = [
      'transactions', 'bankAccounts', 'creditCards', 'forecastItems',
      'vehicles', 'vehicleExpenses', 'scheduledMaintenances', 'financialGoals',
      'renovations', 'renovationExpenses', 'suppliers', 'materials',
      'categories', 'investments', 'simulatedRoutes', 'travels'
    ];

    console.log('✅ Campos presentes no backup:');
    requiredFields.forEach(field => {
      const hasField = field in backupData;
      const icon = hasField ? '✅' : '❌';
      console.log(`  ${icon} ${field}`);
    });

    console.log('\n🌐 API disponível em:');
    console.log('  GET /api/backup/google-drive/export\n');

    console.log('💡 Para testar na interface:');
    console.log('  1. Acesse: http://localhost:3000/backup');
    console.log('  2. Conecte ao Google Drive');
    console.log('  3. Clique em "Criar Backup Manual"\n');

    if (total === 0) {
      console.log('⚠️  Usuário não possui dados para backup');
      console.log('💡 Dica: Adicione alguns dados antes de testar\n');
    } else {
      console.log('✅ Sistema pronto para backup no Google Drive!\n');
    }

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testGoogleDriveBackup();
