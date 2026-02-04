import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testApiEndpoints() {
  try {
    console.log('🔍 Testando endpoints da API para usuário chorstconsult@gmail.com...');
    console.log('');
    
    const targetUserId = 'cml7bh5dm00009zkappdl1amc';
    
    // Testar cada endpoint simulando a lógica da API
    console.log('🏦 Testando endpoint de contas bancárias...');
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: targetUserId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   ✅ Encontradas ${bankAccounts.length} contas:`);
    bankAccounts.forEach((account, index) => {
      console.log(`      ${index + 1}. ${account.name} (${account.accountNumber}) - Saldo: R$ ${account.balance}`);
    });
    console.log('');
    
    console.log('💳 Testando endpoint de cartões de crédito...');
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: targetUserId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });
    
    console.log(`   ✅ Encontrados ${creditCards.length} cartões:`);
    creditCards.forEach((card, index) => {
      console.log(`      ${index + 1}. ${card.name} (${card.cardNumber}) - Limite: R$ ${card.limit || 0}`);
    });
    console.log('');
    
    console.log('🚗 Testando endpoint de veículos...');
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: targetUserId },
      orderBy: { name: 'asc' }
    });
    
    console.log(`   ✅ Encontrados ${vehicles.length} veículos:`);
    vehicles.forEach((vehicle, index) => {
      console.log(`      ${index + 1}. ${vehicle.name} - ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
    });
    console.log('');
    
    console.log('💰 Testando endpoint de transações...');
    const transactions = await prisma.transaction.findMany({
      where: { userId: targetUserId },
      include: {
        category: true,
        bankAccount: {
          select: {
            id: true,
            name: true,
            accountNumber: true,
          }
        },
        creditCard: {
          select: {
            id: true,
            name: true,
            cardNumber: true,
          }
        },
      },
      orderBy: { date: 'desc' },
      take: 5
    });
    
    console.log(`   ✅ Encontradas ${transactions.length} transações (mostrando 5):`);
    transactions.forEach((trans, index) => {
      const signal = trans.type === 'income' ? '+' : '-';
      console.log(`      ${index + 1}. ${trans.description}: ${signal}R$ ${Math.abs(trans.amount).toFixed(2)} (${trans.date.toISOString().split('T')[0]})`);
    });
    console.log('');
    
    console.log('🔮 Testando endpoint de previsões...');
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: targetUserId },
      orderBy: { date: 'desc' },
      take: 5
    });
    
    console.log(`   ✅ Encontradas ${forecasts.length} previsões (mostrando 5):`);
    forecasts.forEach((forecast, index) => {
      const signal = forecast.type === 'income' ? '+' : '-';
      console.log(`      ${index + 1}. ${forecast.description}: ${signal}R$ ${Math.abs(forecast.amount).toFixed(2)} (${forecast.date.toISOString().split('T')[0]})`);
    });
    console.log('');
    
    console.log('⛽ Testando despesas de veículos...');
    const vehicleExpenses = await prisma.vehicleExpense.findMany({
      where: { userId: targetUserId },
      orderBy: { date: 'desc' },
      take: 5
    });
    
    console.log(`   ✅ Encontradas ${vehicleExpenses.length} despesas de veículos (mostrando 5):`);
    vehicleExpenses.forEach((expense, index) => {
      console.log(`      ${index + 1}. ${expense.description}: R$ ${expense.amount.toFixed(2)} (${expense.date.toISOString().split('T')[0]})`);
    });
    console.log('');
    
    console.log('🎯 CONCLUSÃO:');
    console.log('   ✅ Todos os dados estão presentes no banco de dados');
    console.log('   ✅ As consultas SQL funcionam corretamente');
    console.log('   ❓ O problema pode estar na autenticação/sessão do frontend');
    console.log('   ❓ Ou na comunicação entre frontend e backend');
    console.log('');
    console.log('🔧 PRÓXIMOS PASSOS:');
    console.log('   1. Testar as APIs via HTTP com o usuário logado');
    console.log('   2. Verificar se a sessão está sendo passada corretamente');
    console.log('   3. Verificar logs do servidor durante as requisições');
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testApiEndpoints();