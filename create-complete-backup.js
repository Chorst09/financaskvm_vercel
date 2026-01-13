// Script para criar backup completo incluindo as 296 previsões
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function createCompleteBackup() {
  try {
    console.log('📦 CRIANDO BACKUP COMPLETO...');
    console.log('=' .repeat(50));
    
    const userId = 'cmk2t9dep00005eiuri6el19b'; // Carlos
    
    // Buscar todos os dados do usuário
    console.log('🔍 Buscando dados do usuário...');
    
    const [
      transactions,
      bankAccounts,
      creditCards,
      forecastItems,
      categories,
      vehicles,
      investments
    ] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId },
        include: { category: true, bankAccount: true, creditCard: true },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.bankAccount.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.creditCard.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.forecastItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.category.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.vehicle.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.investment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      })
    ]);
    
    console.log('📊 Dados encontrados:');
    console.log(`  Transações: ${transactions.length}`);
    console.log(`  Contas Bancárias: ${bankAccounts.length}`);
    console.log(`  Cartões de Crédito: ${creditCards.length}`);
    console.log(`  Previsões: ${forecastItems.length}`);
    console.log(`  Categorias: ${categories.length}`);
    console.log(`  Veículos: ${vehicles.length}`);
    console.log(`  Investimentos: ${investments.length}`);
    
    // Criar estrutura do backup completo
    const completeBackup = {
      // Transações no formato do backup original
      transactions: transactions.map(t => ({
        id: t.id,
        description: t.description,
        amount: t.amount,
        type: t.type,
        category: t.category?.name || null,
        date: t.date.toISOString(),
        bankAccountId: t.bankAccountId,
        creditCardId: t.creditCardId,
        status: t.status === 'completed' ? 'paid' : t.status
      })),
      
      // Contas bancárias no formato do backup original
      bankAccounts: bankAccounts.map(acc => ({
        id: acc.id,
        bankName: acc.name,
        accountType: acc.accountType === 'corrente' ? 'checking' : acc.accountType,
        accountNumber: acc.accountNumber,
        agency: acc.agency,
        balance: acc.balance,
        overdraftLimit: acc.accountLimit,
        photoUrl: acc.photoUrl || ""
      })),
      
      // Cartões de crédito no formato do backup original
      creditCards: creditCards.map(card => ({
        id: card.id,
        bankName: card.name,
        cardFlag: "Visa", // Padrão, pois não temos brand no schema atual
        cardNumber: card.cardNumber,
        dueDateDay: card.dueDay,
        creditLimit: card.limit,
        currentBalance: card.currentBalance,
        photoUrl: card.photoUrl || ""
      })),
      
      // PREVISÕES - Esta é a parte que estava faltando!
      forecastItems: forecastItems.map(f => ({
        id: f.id,
        description: f.description,
        amount: f.amount,
        type: f.type,
        category: f.category,
        date: f.date.toISOString(),
        creditCardId: f.creditCardId,
        bankAccountId: f.bankAccountId,
        isFixed: f.isFixed,
        installmentId: f.installmentId,
        currentInstallment: f.currentInstallment,
        totalInstallments: f.totalInstallments
      })),
      
      // Veículos
      vehicles: vehicles.map(v => ({
        id: v.id,
        name: v.name,
        brand: v.brand,
        model: v.model,
        year: v.year,
        plate: v.licensePlate,
        color: v.color,
        purchaseOdometer: 0, // Não temos esse campo
        photoUrl: v.photoUrl || ""
      })),
      
      // Categorias customizadas
      customCategories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        type: cat.type,
        icon: cat.icon || "HelpCircle",
        color: cat.color
      })),
      
      // Investimentos
      investments: investments.map(inv => ({
        id: inv.id,
        name: inv.name,
        type: inv.type,
        currentValue: inv.currentValue,
        purchaseValue: inv.purchaseValue,
        purchaseDate: inv.purchaseDate?.toISOString()
      })),
      
      // Arrays vazios para compatibilidade
      vehicleExpenses: [],
      scheduledMaintenances: [],
      financialGoals: [],
      goalContributions: [],
      fixedIncomeAssets: [],
      variableIncomeAssets: [],
      travelEvents: [],
      renovations: [],
      renovationExpenses: [],
      suppliers: [],
      materials: [],
      cashFlowEntries: []
    };
    
    // Salvar backup completo
    const backupFileName = 'backup-complete.json';
    fs.writeFileSync(backupFileName, JSON.stringify(completeBackup, null, 2));
    
    console.log(`\n✅ Backup completo criado: ${backupFileName}`);
    console.log('📋 Resumo do backup:');
    console.log(`  - ${completeBackup.transactions.length} transações`);
    console.log(`  - ${completeBackup.bankAccounts.length} contas bancárias`);
    console.log(`  - ${completeBackup.creditCards.length} cartões de crédito`);
    console.log(`  - ${completeBackup.forecastItems.length} previsões 🎯`);
    console.log(`  - ${completeBackup.vehicles.length} veículos`);
    console.log(`  - ${completeBackup.customCategories.length} categorias`);
    console.log(`  - ${completeBackup.investments.length} investimentos`);
    
    // Mostrar algumas previsões como exemplo
    if (completeBackup.forecastItems.length > 0) {
      console.log('\n📊 Exemplos de previsões:');
      completeBackup.forecastItems.slice(0, 5).forEach((f, i) => {
        console.log(`  ${i+1}. ${f.description} - R$ ${f.amount} (${f.month}/${f.year})`);
      });
      if (completeBackup.forecastItems.length > 5) {
        console.log(`  ... e mais ${completeBackup.forecastItems.length - 5} previsões`);
      }
    }
    
    console.log('\n🚀 Agora você pode usar este backup completo!');
    
  } catch (error) {
    console.error('❌ Erro ao criar backup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createCompleteBackup();