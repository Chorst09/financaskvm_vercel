#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUserData() {
  const email = 'chorstconsult@gmail.com';
  
  console.log(`🔍 Verificando dados para ${email}...`);
  console.log('');

  try {
    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true }
    });

    if (!user) {
      console.error('❌ Usuário não encontrado!');
      return;
    }

    console.log('👤 Usuário encontrado:', user);
    console.log('');

    // Verificar dados
    const [
      vehicles,
      forecastItems,
      vehicleExpenses,
      financialGoals,
      renovations,
      bankAccounts,
      creditCards,
      transactions,
      categories
    ] = await Promise.all([
      prisma.vehicle.count({ where: { userId: user.id } }),
      prisma.forecastItem.count({ where: { userId: user.id } }),
      prisma.vehicleExpense.count({ where: { userId: user.id } }),
      prisma.financialGoal.count({ where: { userId: user.id } }),
      prisma.renovation.count({ where: { userId: user.id } }),
      prisma.bankAccount.count({ where: { userId: user.id } }),
      prisma.creditCard.count({ where: { userId: user.id } }),
      prisma.transaction.count({ where: { userId: user.id } }),
      prisma.category.count({ where: { userId: user.id } })
    ]);

    console.log('📊 Dados encontrados:');
    console.log(`  🚗 Veículos: ${vehicles}`);
    console.log(`  📊 Previsões: ${forecastItems}`);
    console.log(`  ⛽ Despesas de veículos: ${vehicleExpenses}`);
    console.log(`  🎯 Metas financeiras: ${financialGoals}`);
    console.log(`  🏠 Reformas: ${renovations}`);
    console.log(`  🏦 Contas bancárias: ${bankAccounts}`);
    console.log(`  💳 Cartões de crédito: ${creditCards}`);
    console.log(`  💰 Transações: ${transactions}`);
    console.log(`  🏷️ Categorias: ${categories}`);

    const total = vehicles + forecastItems + vehicleExpenses + financialGoals + 
                 renovations + bankAccounts + creditCards + transactions + categories;
    
    console.log(`  📊 Total: ${total} itens`);

    if (total === 0) {
      console.log('');
      console.log('⚠️ Nenhum dado encontrado! Vamos restaurar os dados...');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error);
  }
}

checkUserData()
  .catch(console.error)
  .finally(() => prisma.$disconnect());