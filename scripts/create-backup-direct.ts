import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function createBackupDirect() {
  try {
    console.log('🔍 Buscando usuário para backup...\n');
    
    // Buscar o usuário principal (chorstconsult@gmail.com)
    const user = await prisma.user.findUnique({
      where: {
        email: 'chorstconsult@gmail.com'
      }
    });
    
    if (!user) {
      console.log('❌ Usuário chorstconsult@gmail.com não encontrado');
      return;
    }
    
    console.log('✅ Usuário encontrado:', user.email);
    console.log('👤 User ID:', user.id);
    console.log('');
    
    console.log('💾 Exportando dados do banco...\n');
    
    // Buscar todos os dados do usuário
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
    
    console.log('📊 Dados encontrados:');
    console.log('   - Contas Bancárias:', bankAccounts.length);
    console.log('   - Cartões de Crédito:', creditCards.length);
    console.log('   - Veículos:', vehicles.length);
    console.log('   - Previsões:', forecasts.length);
    console.log('   - Transações:', transactions.length);
    console.log('   - Despesas de Veículos:', vehicleExpenses.length);
    console.log('   - Categorias:', categories.length);
    console.log('   - Investimentos:', investments.length);
    console.log('   - Metas Financeiras:', financialGoals.length);
    console.log('   - Manutenções:', scheduledMaintenances.length);
    console.log('   - Reformas:', renovations.length);
    console.log('   - Despesas de Reformas:', renovationExpenses.length);
    console.log('   - Fornecedores:', suppliers.length);
    console.log('   - Materiais:', materials.length);
    console.log('   - Rotas Simuladas:', simulatedRoutes.length);
    console.log('   - Viagens:', travels.length);
    console.log('');
    
    const total = bankAccounts.length + creditCards.length + vehicles.length + 
                  forecasts.length + transactions.length + vehicleExpenses.length +
                  categories.length + investments.length + financialGoals.length +
                  scheduledMaintenances.length + renovations.length + renovationExpenses.length +
                  suppliers.length + materials.length + simulatedRoutes.length + travels.length;
    
    console.log('📈 Total de itens:', total);
    console.log('');
    
    // Criar backup completo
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
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T').join('-').slice(0, -5);
    const filename = `backup-completo-${timestamp}.json`;
    const filepath = path.join(process.cwd(), 'Backup', filename);
    
    // Garantir que a pasta existe
    const backupDir = path.join(process.cwd(), 'Backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    fs.writeFileSync(filepath, JSON.stringify(backup, null, 2));
    
    const fileSize = fs.statSync(filepath).size;
    const fileSizeKB = (fileSize / 1024).toFixed(2);
    
    console.log('✅ Backup criado com sucesso!');
    console.log('📁 Arquivo:', filename);
    console.log('📂 Local:', filepath);
    console.log('📦 Tamanho:', fileSizeKB, 'KB');
    console.log('');
    console.log('💡 Você pode usar este arquivo para restaurar seus dados.');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createBackupDirect();
