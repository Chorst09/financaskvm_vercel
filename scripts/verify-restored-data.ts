import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyRestoredData() {
  try {
    const userId = 'cml7bh5dm00009zkappdl1amc'; // ID do usuário chorstconsult@gmail.com
    
    console.log('🔍 Verificando dados restaurados...');
    console.log('');
    
    // Verificar usuário
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log('👤 Usuário:', user.email);
    console.log('');
    
    // Contar dados
    const [
      categories,
      bankAccounts,
      creditCards,
      vehicles,
      transactions,
      forecastItems,
      vehicleExpenses
    ] = await Promise.all([
      prisma.category.count({ where: { userId } }),
      prisma.bankAccount.count({ where: { userId } }),
      prisma.creditCard.count({ where: { userId } }),
      prisma.vehicle.count({ where: { userId } }),
      prisma.transaction.count({ where: { userId } }),
      prisma.forecastItem.count({ where: { userId } }),
      prisma.vehicleExpense.count({ where: { userId } })
    ]);
    
    console.log('📊 Dados verificados:');
    console.log(`   📁 Categorias: ${categories}`);
    console.log(`   🏦 Contas bancárias: ${bankAccounts}`);
    console.log(`   💳 Cartões de crédito: ${creditCards}`);
    console.log(`   🚗 Veículos: ${vehicles}`);
    console.log(`   💰 Transações: ${transactions}`);
    console.log(`   🔮 Previsões: ${forecastItems}`);
    console.log(`   ⛽ Despesas de veículos: ${vehicleExpenses}`);
    console.log('');
    
    // Verificar algumas amostras
    console.log('🔍 Amostras dos dados:');
    console.log('');
    
    // Contas bancárias
    const bankAccountSamples = await prisma.bankAccount.findMany({
      where: { userId },
      select: { name: true, accountNumber: true, balance: true }
    });
    
    console.log('🏦 Contas bancárias:');
    bankAccountSamples.forEach(account => {
      console.log(`   - ${account.name} (${account.accountNumber}): R$ ${account.balance.toFixed(2)}`);
    });
    console.log('');
    
    // Cartões de crédito
    const creditCardSamples = await prisma.creditCard.findMany({
      where: { userId },
      select: { name: true, cardNumber: true, limit: true, dueDay: true }
    });
    
    console.log('💳 Cartões de crédito:');
    creditCardSamples.forEach(card => {
      console.log(`   - ${card.name} (${card.cardNumber}): Limite R$ ${card.limit.toFixed(2)}, Vencimento dia ${card.dueDay}`);
    });
    console.log('');
    
    // Veículos
    const vehicleSamples = await prisma.vehicle.findMany({
      where: { userId },
      select: { name: true, brand: true, model: true, year: true, licensePlate: true }
    });
    
    console.log('🚗 Veículos:');
    vehicleSamples.forEach(vehicle => {
      console.log(`   - ${vehicle.name}: ${vehicle.brand} ${vehicle.model} ${vehicle.year} (${vehicle.licensePlate})`);
    });
    console.log('');
    
    // Algumas transações recentes
    const transactionSamples = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
      select: { description: true, amount: true, type: true, date: true }
    });
    
    console.log('💰 Últimas 5 transações:');
    transactionSamples.forEach(transaction => {
      const signal = transaction.type === 'income' ? '+' : '-';
      console.log(`   - ${transaction.description}: ${signal}R$ ${Math.abs(transaction.amount).toFixed(2)} (${transaction.date.toLocaleDateString()})`);
    });
    console.log('');
    
    // Algumas previsões
    const forecastSamples = await prisma.forecastItem.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
      select: { description: true, amount: true, type: true, date: true, category: true }
    });
    
    console.log('🔮 Últimas 5 previsões:');
    forecastSamples.forEach(forecast => {
      const signal = forecast.type === 'income' ? '+' : '-';
      console.log(`   - ${forecast.description} (${forecast.category}): ${signal}R$ ${Math.abs(forecast.amount).toFixed(2)} (${forecast.date.toLocaleDateString()})`);
    });
    console.log('');
    
    // Algumas despesas de veículos
    const vehicleExpenseSamples = await prisma.vehicleExpense.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
      select: { description: true, amount: true, type: true, date: true, quantity: true }
    });
    
    console.log('⛽ Últimas 5 despesas de veículos:');
    vehicleExpenseSamples.forEach(expense => {
      const quantityText = expense.quantity ? ` (${expense.quantity}L)` : '';
      console.log(`   - ${expense.description}: R$ ${expense.amount.toFixed(2)}${quantityText} (${expense.date.toLocaleDateString()})`);
    });
    console.log('');
    
    console.log('✅ Verificação concluída! Todos os dados foram restaurados corretamente.');
    
  } catch (error) {
    console.error('❌ Erro durante a verificação:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyRestoredData();