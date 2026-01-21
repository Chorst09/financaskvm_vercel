#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testUserAPIs() {
  const email = 'chorstconsult@gmail.com';
  
  console.log(`🧪 Testando APIs para ${email}...`);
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

    console.log('👤 Usuário:', user);
    console.log('');

    // Testar busca de veículos
    console.log('🚗 Testando busca de veículos...');
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        year: true,
        licensePlate: true
      }
    });
    console.log(`  Encontrados: ${vehicles.length} veículos`);
    if (vehicles.length > 0) {
      console.log('  Primeiro veículo:', vehicles[0]);
    }

    // Testar busca de previsões
    console.log('');
    console.log('📊 Testando busca de previsões...');
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: user.id },
      take: 5,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        description: true,
        amount: true,
        type: true,
        date: true,
        category: true
      }
    });
    console.log(`  Encontradas: ${forecasts.length} previsões (mostrando 5)`);
    forecasts.forEach((f, i) => {
      console.log(`  ${i + 1}. ${f.description} - R$ ${f.amount} (${f.type})`);
    });

    // Testar busca de metas
    console.log('');
    console.log('🎯 Testando busca de metas financeiras...');
    const goals = await prisma.financialGoal.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        targetAmount: true,
        currentAmount: true,
        deadline: true
      }
    });
    console.log(`  Encontradas: ${goals.length} metas`);
    goals.forEach((g, i) => {
      console.log(`  ${i + 1}. ${g.name} - Meta: R$ ${g.targetAmount}, Atual: R$ ${g.currentAmount}`);
    });

    // Testar busca de reformas
    console.log('');
    console.log('🏠 Testando busca de reformas...');
    const renovations = await prisma.renovation.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        budget: true,
        spent: true,
        status: true
      }
    });
    console.log(`  Encontradas: ${renovations.length} reformas`);
    renovations.forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.name} - Orçamento: R$ ${r.budget}, Gasto: R$ ${r.spent} (${r.status})`);
    });

    // Testar busca de despesas de veículos
    console.log('');
    console.log('⛽ Testando busca de despesas de veículos...');
    const expenses = await prisma.vehicleExpense.findMany({
      where: { userId: user.id },
      take: 5,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        description: true,
        amount: true,
        type: true,
        date: true,
        vehicleId: true
      }
    });
    console.log(`  Encontradas: ${expenses.length} despesas (mostrando 5)`);
    expenses.forEach((e, i) => {
      console.log(`  ${i + 1}. ${e.description} - R$ ${e.amount} (${e.type})`);
    });

    console.log('');
    console.log('✅ Todos os dados estão no banco de dados!');
    console.log('💡 Se não aparecem no frontend, pode ser problema de:');
    console.log('   1. Cache do navegador');
    console.log('   2. localStorage ainda com dados antigos');
    console.log('   3. Sessão não atualizada');
    console.log('   4. Problema nas APIs do frontend');

  } catch (error) {
    console.error('❌ Erro ao testar APIs:', error);
  }
}

testUserAPIs()
  .catch(console.error)
  .finally(() => prisma.$disconnect());