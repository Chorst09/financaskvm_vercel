import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanDuplicates() {
  try {
    console.log('🧹 Limpando duplicatas...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    // Limpar veículos duplicados
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' }
    });
    
    if (vehicles.length > 1) {
      console.log(`🚗 Encontrados ${vehicles.length} veículos, mantendo o primeiro...`);
      for (let i = 1; i < vehicles.length; i++) {
        await prisma.vehicle.delete({ where: { id: vehicles[i].id } });
        console.log(`  ✅ Removido: ${vehicles[i].name}`);
      }
    }
    
    // Limpar metas duplicadas
    const goals = await prisma.financialGoal.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' }
    });
    
    if (goals.length > 1) {
      console.log(`\n🎯 Encontradas ${goals.length} metas, mantendo a primeira...`);
      for (let i = 1; i < goals.length; i++) {
        await prisma.financialGoal.delete({ where: { id: goals[i].id } });
        console.log(`  ✅ Removida: ${goals[i].name}`);
      }
    }
    
    // Limpar transações duplicadas (mesmo description, amount e date)
    const transactions = await prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' }
    });
    
    const seen = new Set();
    const toDelete = [];
    
    for (const t of transactions) {
      const key = `${t.description}-${t.amount}-${t.date.toISOString()}`;
      if (seen.has(key)) {
        toDelete.push(t.id);
      } else {
        seen.add(key);
      }
    }
    
    if (toDelete.length > 0) {
      console.log(`\n💰 Encontradas ${toDelete.length} transações duplicadas, removendo...`);
      for (const id of toDelete) {
        await prisma.transaction.delete({ where: { id } });
      }
      console.log(`  ✅ ${toDelete.length} transações removidas`);
    }
    
    // Limpar previsões duplicadas
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' }
    });
    
    const seenForecasts = new Set();
    const toDeleteForecasts = [];
    
    for (const f of forecasts) {
      const key = `${f.description}-${f.amount}-${f.type}`;
      if (seenForecasts.has(key)) {
        toDeleteForecasts.push(f.id);
      } else {
        seenForecasts.add(key);
      }
    }
    
    if (toDeleteForecasts.length > 0) {
      console.log(`\n📊 Encontradas ${toDeleteForecasts.length} previsões duplicadas, removendo...`);
      for (const id of toDeleteForecasts) {
        await prisma.forecastItem.delete({ where: { id } });
      }
      console.log(`  ✅ ${toDeleteForecasts.length} previsões removidas`);
    }
    
    console.log('\n✅ Limpeza concluída!\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDuplicates();
