#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function transferData() {
  console.log('🔄 Transferindo dados para chorstconsult@gmail.com...');

  try {
    // Buscar os usuários
    const sourceUser = await prisma.user.findUnique({
      where: { email: 'chorst0918@gmail.com' }
    });

    const targetUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!sourceUser) {
      console.error('❌ Usuário fonte não encontrado: chorst0918@gmail.com');
      return;
    }

    if (!targetUser) {
      console.error('❌ Usuário destino não encontrado: chorstconsult@gmail.com');
      return;
    }

    console.log('👤 Transferindo dados de:', sourceUser.email);
    console.log('👤 Para:', targetUser.email);
    console.log('');

    // Transferir dados em transação
    await prisma.$transaction(async (tx) => {
      const results = {
        vehicles: 0,
        forecastItems: 0,
        vehicleExpenses: 0,
        financialGoals: 0,
        renovations: 0
      };

      // 1. Transferir veículos
      const vehiclesUpdated = await tx.vehicle.updateMany({
        where: { userId: sourceUser.id },
        data: { userId: targetUser.id }
      });
      results.vehicles = vehiclesUpdated.count;

      // 2. Transferir previsões
      const forecastsUpdated = await tx.forecastItem.updateMany({
        where: { userId: sourceUser.id },
        data: { userId: targetUser.id }
      });
      results.forecastItems = forecastsUpdated.count;

      // 3. Transferir despesas de veículos
      const expensesUpdated = await tx.vehicleExpense.updateMany({
        where: { userId: sourceUser.id },
        data: { userId: targetUser.id }
      });
      results.vehicleExpenses = expensesUpdated.count;

      // 4. Transferir metas financeiras
      const goalsUpdated = await tx.financialGoal.updateMany({
        where: { userId: sourceUser.id },
        data: { userId: targetUser.id }
      });
      results.financialGoals = goalsUpdated.count;

      // 5. Transferir reformas
      const renovationsUpdated = await tx.renovation.updateMany({
        where: { userId: sourceUser.id },
        data: { userId: targetUser.id }
      });
      results.renovations = renovationsUpdated.count;

      console.log('✅ Transferência concluída:');
      console.log(`  🚗 Veículos: ${results.vehicles}`);
      console.log(`  📊 Previsões: ${results.forecastItems}`);
      console.log(`  ⛽ Despesas de veículos: ${results.vehicleExpenses}`);
      console.log(`  🎯 Metas financeiras: ${results.financialGoals}`);
      console.log(`  🏠 Reformas: ${results.renovations}`);

      const total = results.vehicles + results.forecastItems + results.vehicleExpenses + 
                   results.financialGoals + results.renovations;
      
      console.log(`  📊 Total transferido: ${total} itens`);
    });

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ TRANSFERÊNCIA CONCLUÍDA!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Faça login com: chorstconsult@gmail.com');
    console.log('🔒 Senha: Chorst@2025');
    console.log('📊 Todos os dados foram transferidos!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Erro durante a transferência:', error);
    throw error;
  }
}

transferData()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });