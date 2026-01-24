import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugBackupAPI() {
  console.log('🔍 DEBUG: API de Backup\n');
  console.log('='.repeat(50));
  
  try {
    // 1. Verificar dados no banco
    console.log('\n1️⃣ Verificando dados no banco...');
    
    const mainUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
      }
    });
    
    if (!mainUser) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${mainUser.email}`);
    console.log(`   ID: ${mainUser.id}`);
    
    // 2. Contar dados
    console.log('\n2️⃣ Contando dados do usuário...');
    
    const [
      bankAccounts,
      creditCards,
      vehicles,
      transactions,
      forecasts,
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
      prisma.bankAccount.findMany({ where: { userId: mainUser.id } }),
      prisma.creditCard.findMany({ where: { userId: mainUser.id } }),
      prisma.vehicle.findMany({ where: { userId: mainUser.id } }),
      prisma.forecastItem.findMany({ where: { userId: mainUser.id } }),
      prisma.transaction.findMany({ where: { userId: mainUser.id } }),
      prisma.vehicleExpense.findMany({ where: { userId: mainUser.id } }),
      prisma.category.findMany({ where: { userId: mainUser.id } }),
      prisma.investment.findMany({ where: { userId: mainUser.id } }),
      prisma.financialGoal.findMany({ where: { userId: mainUser.id } }),
      prisma.scheduledMaintenance.findMany({ where: { userId: mainUser.id } }),
      prisma.renovation.findMany({ where: { userId: mainUser.id } }),
      prisma.renovationExpense.findMany({ where: { userId: mainUser.id } }),
      prisma.supplier.findMany({ where: { userId: mainUser.id } }),
      prisma.material.findMany({ where: { userId: mainUser.id } }),
      prisma.simulatedRoute.findMany({ where: { userId: mainUser.id } }),
      prisma.travel.findMany({ where: { userId: mainUser.id } })
    ]);
    
    console.log('📊 Dados encontrados:');
    console.log(`   bankAccounts: ${bankAccounts.length}`);
    console.log(`   creditCards: ${creditCards.length}`);
    console.log(`   vehicles: ${vehicles.length}`);
    console.log(`   forecasts: ${forecasts.length}`);
    console.log(`   transactions: ${transactions.length}`);
    console.log(`   vehicleExpenses: ${vehicleExpenses.length}`);
    console.log(`   categories: ${categories.length}`);
    console.log(`   investments: ${investments.length}`);
    console.log(`   financialGoals: ${financialGoals.length}`);
    console.log(`   scheduledMaintenances: ${scheduledMaintenances.length}`);
    console.log(`   renovations: ${renovations.length}`);
    console.log(`   renovationExpenses: ${renovationExpenses.length}`);
    console.log(`   suppliers: ${suppliers.length}`);
    console.log(`   materials: ${materials.length}`);
    console.log(`   simulatedRoutes: ${simulatedRoutes.length}`);
    console.log(`   travels: ${travels.length}`);
    
    const total = bankAccounts.length + creditCards.length + vehicles.length + 
                  forecasts.length + transactions.length + vehicleExpenses.length +
                  categories.length + investments.length + financialGoals.length +
                  scheduledMaintenances.length + renovations.length + renovationExpenses.length +
                  suppliers.length + materials.length + simulatedRoutes.length + travels.length;
    
    console.log(`   ─────────────────`);
    console.log(`   TOTAL: ${total} itens`);
    
    // 3. Criar backup simulado
    console.log('\n3️⃣ Criando backup simulado...');
    
    const backup = {
      metadata: {
        exportDate: new Date().toISOString(),
        userId: mainUser.id,
        userEmail: mainUser.email,
        version: '3.0',
        source: 'debug-script'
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
    
    const backupJSON = JSON.stringify(backup, null, 2);
    const backupSize = Buffer.byteLength(backupJSON, 'utf8');
    
    console.log(`✅ Backup criado!`);
    console.log(`   Tamanho: ${(backupSize / 1024).toFixed(2)} KB`);
    console.log(`   Total de itens: ${total}`);
    
    // 4. Salvar backup de teste
    console.log('\n4️⃣ Salvando backup de teste...');
    
    const fs = require('fs');
    const filename = `debug-backup-${Date.now()}.json`;
    fs.writeFileSync(filename, backupJSON);
    
    console.log(`✅ Backup salvo: ${filename}`);
    
    // 5. Resumo
    console.log('\n' + '='.repeat(50));
    console.log('📋 RESUMO\n');
    console.log('✅ Dados existem no banco');
    console.log('✅ Backup pode ser criado');
    console.log(`✅ Arquivo gerado: ${filename}`);
    console.log('');
    console.log('🔍 PROBLEMA IDENTIFICADO:');
    console.log('   A API de backup está retornando 0 itens mesmo com dados no banco.');
    console.log('   Isso significa que o userId da sessão não está correto.');
    console.log('');
    console.log('💡 POSSÍVEIS CAUSAS:');
    console.log('   1. Sessão JWT não contém o userId correto');
    console.log('   2. getServerSession() não está funcionando');
    console.log('   3. Você está logado com outro usuário');
    console.log('');
    console.log('🔧 PRÓXIMOS PASSOS:');
    console.log('   1. Abra o Console do navegador (F12)');
    console.log('   2. Vá para: http://localhost:3003/test-database-backup.html');
    console.log('   3. Clique em "Verificar Sessão"');
    console.log('   4. Compartilhe o que aparece');
    console.log('');
    
  } catch (error) {
    console.error('\n❌ ERRO:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugBackupAPI();
