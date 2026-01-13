// Script completo para verificar e recuperar todos os dados do usuário
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function completeDataCheck() {
  try {
    console.log('🔍 VERIFICAÇÃO COMPLETA DE DADOS - chorstconsult@gmail.com');
    console.log('=' .repeat(60));
    
    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`👤 Usuário: ${user.name} (${user.email})`);
    console.log(`📋 ID: ${user.id}`);
    console.log('');
    
    // 1. TRANSAÇÕES
    console.log('💰 TRANSAÇÕES:');
    const transactions = await prisma.transaction.findMany({
      where: { userId: user.id },
      include: {
        category: true,
        bankAccount: true,
        creditCard: true
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${transactions.length}`);
    transactions.forEach((t, i) => {
      console.log(`   ${i+1}. ${t.description} - R$ ${t.amount} (${t.type}) - ${new Date(t.date).toLocaleDateString()}`);
    });
    console.log('');
    
    // 2. CONTAS BANCÁRIAS
    console.log('🏦 CONTAS BANCÁRIAS:');
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${bankAccounts.length}`);
    bankAccounts.forEach((acc, i) => {
      console.log(`   ${i+1}. ${acc.name} - R$ ${acc.balance} (${acc.accountType})`);
    });
    console.log('');
    
    // 3. CARTÕES DE CRÉDITO
    console.log('💳 CARTÕES DE CRÉDITO:');
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${creditCards.length}`);
    creditCards.forEach((card, i) => {
      console.log(`   ${i+1}. ${card.name} (${card.brand}) - Limite: R$ ${card.creditLimit}`);
    });
    console.log('');
    
    // 4. PREVISÕES
    console.log('📊 PREVISÕES:');
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10 // Mostrar apenas as 10 mais recentes
    });
    
    console.log(`   Total: ${await prisma.forecastItem.count({ where: { userId: user.id } })}`);
    console.log('   Últimas 10:');
    forecasts.forEach((f, i) => {
      console.log(`   ${i+1}. ${f.description} - R$ ${f.amount} (${f.type}) - ${f.month}/${f.year}`);
    });
    console.log('');
    
    // 5. VEÍCULOS
    console.log('🚗 VEÍCULOS:');
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${vehicles.length}`);
    vehicles.forEach((v, i) => {
      console.log(`   ${i+1}. ${v.name} (${v.brand} ${v.model}) - ${v.year} - ${v.licensePlate}`);
    });
    console.log('');
    
    // 6. INVESTIMENTOS
    console.log('📈 INVESTIMENTOS:');
    const investments = await prisma.investment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${investments.length}`);
    investments.forEach((inv, i) => {
      console.log(`   ${i+1}. ${inv.name} (${inv.type}) - R$ ${inv.currentValue}`);
    });
    console.log('');
    
    // 7. CATEGORIAS
    console.log('🏷️ CATEGORIAS:');
    const categories = await prisma.category.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   Total: ${categories.length}`);
    categories.forEach((cat, i) => {
      console.log(`   ${i+1}. ${cat.name} (${cat.type}) - Cor: ${cat.color}`);
    });
    console.log('');
    
    // VERIFICAR DADOS ÓRFÃOS
    console.log('🔍 VERIFICANDO DADOS ÓRFÃOS...');
    console.log('');
    
    // Verificar se há dados sem userId ou com userId incorreto
    const orphanTransactions = await prisma.transaction.findMany({
      where: {
        OR: [
          { userId: null },
          { userId: { not: user.id } }
        ]
      },
      take: 5
    });
    
    if (orphanTransactions.length > 0) {
      console.log('⚠️ TRANSAÇÕES ÓRFÃS ENCONTRADAS:');
      orphanTransactions.forEach((t, i) => {
        console.log(`   ${i+1}. ${t.description} - User: ${t.userId || 'NULL'}`);
      });
      console.log('');
    }
    
    const orphanVehicles = await prisma.vehicle.findMany({
      where: {
        OR: [
          { userId: null },
          { userId: { not: user.id } }
        ]
      }
    });
    
    if (orphanVehicles.length > 0) {
      console.log('⚠️ VEÍCULOS ÓRFÃOS ENCONTRADOS:');
      orphanVehicles.forEach((v, i) => {
        console.log(`   ${i+1}. ${v.name} (${v.brand} ${v.model}) - User: ${v.userId || 'NULL'}`);
      });
      console.log('');
    }
    
    const orphanForecasts = await prisma.forecastItem.findMany({
      where: {
        OR: [
          { userId: null },
          { userId: { not: user.id } }
        ]
      },
      take: 5
    });
    
    if (orphanForecasts.length > 0) {
      console.log('⚠️ PREVISÕES ÓRFÃS ENCONTRADAS:');
      orphanForecasts.forEach((f, i) => {
        console.log(`   ${i+1}. ${f.description} - User: ${f.userId || 'NULL'}`);
      });
      console.log('');
    }
    
    console.log('✅ VERIFICAÇÃO COMPLETA FINALIZADA');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

completeDataCheck();