import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAllData() {
  try {
    console.log('🔍 VERIFICANDO TODOS OS DADOS EM PRODUÇÃO\n');
    console.log('='.repeat(60) + '\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`👤 Usuário: ${user.name} (${user.email})`);
    console.log(`   ID: ${user.id}\n`);
    console.log('='.repeat(60) + '\n');
    
    // Contas Bancárias
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: user.id }
    });
    console.log(`💳 CONTAS BANCÁRIAS: ${bankAccounts.length}`);
    bankAccounts.forEach((acc, i) => {
      console.log(`  ${i + 1}. ${acc.name} - ${acc.accountNumber} (R$ ${acc.balance})`);
    });
    console.log('');
    
    // Cartões de Crédito
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });
    console.log(`💳 CARTÕES DE CRÉDITO: ${creditCards.length}`);
    creditCards.forEach((card, i) => {
      console.log(`  ${i + 1}. ${card.name} - ${card.cardNumber} (Limite: R$ ${card.limit})`);
    });
    console.log('');
    
    // Transações
    const transactions = await prisma.transaction.findMany({
      where: { userId: user.id }
    });
    console.log(`💰 TRANSAÇÕES: ${transactions.length}`);
    if (transactions.length > 0) {
      console.log(`  Últimas 5:`);
      transactions.slice(0, 5).forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.description} - R$ ${t.amount} (${t.date})`);
      });
    }
    console.log('');
    
    // Previsões (Forecast Items)
    const forecastItems = await prisma.forecastItem.findMany({
      where: { userId: user.id }
    });
    console.log(`📊 PREVISÕES (Forecast Items): ${forecastItems.length}`);
    if (forecastItems.length > 0) {
      console.log(`  Primeiras 5:`);
      forecastItems.slice(0, 5).forEach((f, i) => {
        console.log(`  ${i + 1}. ${f.description} - R$ ${f.amount}`);
      });
    }
    console.log('');
    
    // Veículos
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id }
    });
    console.log(`🚗 VEÍCULOS: ${vehicles.length}`);
    if (vehicles.length > 0) {
      vehicles.forEach((v, i) => {
        console.log(`  ${i + 1}. ${v.name} - ${v.licensePlate}`);
      });
    }
    console.log('');
    
    // Despesas de Veículos
    const vehicleExpenses = await prisma.vehicleExpense.findMany({
      where: { userId: user.id }
    });
    console.log(`⛽ DESPESAS DE VEÍCULOS: ${vehicleExpenses.length}`);
    if (vehicleExpenses.length > 0) {
      console.log(`  Últimas 5:`);
      vehicleExpenses.slice(0, 5).forEach((e, i) => {
        console.log(`  ${i + 1}. ${e.description} - R$ ${e.amount} (${e.date})`);
      });
    }
    console.log('');
    
    // Metas Financeiras
    const financialGoals = await prisma.financialGoal.findMany({
      where: { userId: user.id }
    });
    console.log(`🎯 METAS FINANCEIRAS: ${financialGoals.length}`);
    if (financialGoals.length > 0) {
      financialGoals.forEach((g, i) => {
        console.log(`  ${i + 1}. ${g.name} - Meta: R$ ${g.targetAmount} / Atual: R$ ${g.currentAmount}`);
      });
    }
    console.log('');
    
    // Investimentos
    const investments = await prisma.investment.findMany({
      where: { userId: user.id }
    });
    console.log(`📈 INVESTIMENTOS: ${investments.length}`);
    if (investments.length > 0) {
      investments.forEach((inv, i) => {
        console.log(`  ${i + 1}. ${inv.name} - R$ ${inv.currentValue}`);
      });
    }
    console.log('');
    
    // Categorias
    const categories = await prisma.category.findMany({
      where: { userId: user.id }
    });
    console.log(`📁 CATEGORIAS PERSONALIZADAS: ${categories.length}`);
    console.log('');
    
    // Renovações
    const renovations = await prisma.renovation.findMany({
      where: { userId: user.id }
    });
    console.log(`🏠 RENOVAÇÕES: ${renovations.length}`);
    console.log('');
    
    // Viagens
    const travels = await prisma.travel.findMany({
      where: { userId: user.id }
    });
    console.log(`✈️ VIAGENS: ${travels.length}`);
    console.log('');
    
    // Planos de Licença
    const licensePlans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' }
    });
    console.log(`📋 PLANOS DE LICENÇA: ${licensePlans.length}`);
    if (licensePlans.length > 0) {
      licensePlans.forEach((plan, i) => {
        const monthlyPrice = plan.price / (plan.durationDays / 30);
        console.log(`  ${i + 1}. ${plan.displayName} - R$ ${plan.price.toFixed(2)} (R$ ${monthlyPrice.toFixed(2)}/mês)`);
      });
    }
    console.log('');
    
    console.log('='.repeat(60));
    console.log('\n📊 RESUMO TOTAL:');
    console.log(`  Contas Bancárias: ${bankAccounts.length}`);
    console.log(`  Cartões de Crédito: ${creditCards.length}`);
    console.log(`  Transações: ${transactions.length}`);
    console.log(`  Previsões: ${forecastItems.length}`);
    console.log(`  Veículos: ${vehicles.length}`);
    console.log(`  Despesas de Veículos: ${vehicleExpenses.length}`);
    console.log(`  Metas Financeiras: ${financialGoals.length}`);
    console.log(`  Investimentos: ${investments.length}`);
    console.log(`  Categorias: ${categories.length}`);
    console.log(`  Renovações: ${renovations.length}`);
    console.log(`  Viagens: ${travels.length}`);
    console.log(`  Planos de Licença: ${licensePlans.length}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllData();
