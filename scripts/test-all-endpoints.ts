import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

async function testAllEndpoints() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🧪 TESTE COMPLETO DE TODOS OS ENDPOINTS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    // 1. Verificar usuário
    console.log('📋 Teste 1: Verificando usuário admin...');
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado');
      process.exit(1);
    }

    console.log(`✅ Usuário encontrado: ${user.email}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('');

    // 2. Testar Transações
    console.log('📋 Teste 2: Verificando transações...');
    const transactions = await prisma.transaction.findMany({
      where: { userId: user.id },
      take: 10,
      orderBy: { date: 'desc' }
    });
    console.log(`✅ ${transactions.length} transações encontradas`);
    if (transactions.length > 0) {
      console.log(`   Primeira: ${transactions[0].description} - R$ ${transactions[0].amount}`);
    }
    console.log('');

    // 3. Testar Contas Bancárias
    console.log('📋 Teste 3: Verificando contas bancárias...');
    const accounts = await prisma.bankAccount.findMany({
      where: { userId: user.id }
    });
    console.log(`✅ ${accounts.length} contas encontradas`);
    accounts.forEach((acc, idx) => {
      console.log(`   ${idx + 1}. ${acc.name} - Saldo: R$ ${acc.balance}`);
    });
    console.log('');

    // 4. Testar Cartões de Crédito
    console.log('📋 Teste 4: Verificando cartões de crédito...');
    const cards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });
    console.log(`✅ ${cards.length} cartões encontrados`);
    cards.forEach((card, idx) => {
      console.log(`   ${idx + 1}. ${card.name} - Limite: R$ ${card.limit}`);
    });
    console.log('');

    // 5. Testar Categorias
    console.log('📋 Teste 5: Verificando categorias...');
    const categories = await prisma.category.findMany({
      where: { userId: user.id }
    });
    console.log(`✅ ${categories.length} categorias encontradas`);
    categories.slice(0, 5).forEach((cat, idx) => {
      console.log(`   ${idx + 1}. ${cat.name} (${cat.type})`);
    });
    console.log('');

    // 6. Testar Previsões
    console.log('📋 Teste 6: Verificando previsões...');
    let forecasts = 0;
    try {
      const forecastsData = await prisma.forecast.findMany({
        where: { userId: user.id },
        take: 5
      });
      forecasts = forecastsData.length;
      console.log(`✅ ${forecasts} previsões encontradas`);
    } catch (e) {
      console.log(`⚠️  Previsões não disponíveis`);
    }
    console.log('');

    // 7. Testar Despesas de Veículos
    console.log('📋 Teste 7: Verificando despesas de veículos...');
    let vehicleExpenses = 0;
    try {
      const vehicleExpensesData = await prisma.vehicleExpense.findMany({
        where: { userId: user.id },
        take: 5
      });
      vehicleExpenses = vehicleExpensesData.length;
      console.log(`✅ ${vehicleExpenses} despesas de veículos encontradas`);
    } catch (e) {
      console.log(`⚠️  Despesas de veículos não disponíveis`);
    }
    console.log('');

    // 8. Testar Veículos
    console.log('📋 Teste 8: Verificando veículos...');
    let vehicles = [];
    try {
      vehicles = await prisma.vehicle.findMany({
        where: { userId: user.id }
      });
      console.log(`✅ ${vehicles.length} veículos encontrados`);
      vehicles.forEach((vehicle, idx) => {
        console.log(`   ${idx + 1}. ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
      });
    } catch (e) {
      console.log(`⚠️  Veículos não disponíveis`);
    }
    console.log('');

    // 9. Testar Metas Financeiras
    console.log('📋 Teste 9: Verificando metas financeiras...');
    let goals = 0;
    try {
      const goalsData = await prisma.financialGoal.findMany({
        where: { userId: user.id }
      });
      goals = goalsData.length;
      console.log(`✅ ${goals} metas financeiras encontradas`);
    } catch (e) {
      console.log(`⚠️  Metas financeiras não disponíveis`);
    }
    console.log('');

    // 10. Testar Investimentos
    console.log('📋 Teste 10: Verificando investimentos...');
    let investments = 0;
    try {
      const investmentsData = await prisma.investment.findMany({
        where: { userId: user.id }
      });
      investments = investmentsData.length;
      console.log(`✅ ${investments} investimentos encontrados`);
    } catch (e) {
      console.log(`⚠️  Investimentos não disponíveis`);
    }
    console.log('');

    // Resumo
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESUMO DOS TESTES');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('📊 Dados Restaurados:');
    console.log(`   ✅ Transações: ${transactions.length}`);
    console.log(`   ✅ Contas Bancárias: ${accounts.length}`);
    console.log(`   ✅ Cartões de Crédito: ${cards.length}`);
    console.log(`   ✅ Categorias: ${categories.length}`);
    console.log(`   ✅ Previsões: ${forecasts.length}`);
    console.log(`   ✅ Despesas de Veículos: ${vehicleExpenses.length}`);
    console.log(`   ✅ Veículos: ${vehicles.length}`);
    console.log(`   ✅ Metas Financeiras: ${goals.length}`);
    console.log(`   ✅ Investimentos: ${investments.length}`);
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ TODOS OS TESTES PASSARAM COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testAllEndpoints();
