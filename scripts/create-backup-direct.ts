import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function createBackupDirect() {
  try {
    console.log('💾 Criando backup direto do banco de dados...\n');
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
      }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}`);
    console.log(`   ID: ${user.id}\n`);
    
    // Buscar todos os dados
    console.log('📊 Buscando dados...');
    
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
    
    const total = bankAccounts.length + creditCards.length + vehicles.length + 
                  forecasts.length + transactions.length + vehicleExpenses.length +
                  categories.length + investments.length + financialGoals.length +
                  scheduledMaintenances.length + renovations.length + renovationExpenses.length +
                  suppliers.length + materials.length + simulatedRoutes.length + travels.length;
    
    console.log(`✅ ${total} itens encontrados\n`);
    
    // Criar backup
    const backup = {
      metadata: {
        exportDate: new Date().toISOString(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        version: '3.0',
        source: 'direct-script'
      },
      stats: {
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
      },
      transactions,
      bankAccounts,
      creditCards,
      forecastItems: forecasts,
      vehicles,
      vehicleExpenses,
      scheduledMaintenances,
      financialGoals,
      categories,
      investments,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      simulatedRoutes,
      travels,
      goalContributions: [],
      customCategories: categories,
      fixedIncomeAssets: [],
      variableIncomeAssets: [],
      travelEvents: travels,
      cashFlowEntries: []
    };
    
    // Salvar arquivo
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    const filename = `Backup/backup-completo-${date}-${time}.json`;
    
    fs.writeFileSync(filename, JSON.stringify(backup, null, 2));
    
    const sizeKB = (fs.statSync(filename).size / 1024).toFixed(2);
    
    console.log('✅ BACKUP CRIADO COM SUCESSO!\n');
    console.log(`📁 Arquivo: ${filename}`);
    console.log(`📦 Tamanho: ${sizeKB} KB`);
    console.log(`📊 Total de itens: ${total}`);
    console.log('');
    console.log('🎯 Estatísticas:');
    Object.entries(backup.stats).forEach(([key, value]) => {
      if (value > 0) {
        console.log(`   ${key}: ${value}`);
      }
    });
    console.log('');
    console.log('✅ Use este arquivo para restaurar seus dados!');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createBackupDirect();
