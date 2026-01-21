import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔍 Verificando configuração do banco de dados...\n');
    
    // Verificar usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
    
    console.log('👥 Últimos 5 usuários:');
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.role}) - ${user.createdAt.toLocaleDateString('pt-BR')}`);
    });
    
    // Verificar planos
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
    });
    
    console.log(`\n📋 Planos ativos: ${plans.length}`);
    plans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });
    
    // Verificar transações
    const transactions = await prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
    
    console.log(`\n💰 Últimas 5 transações:`);
    transactions.forEach(tx => {
      console.log(`   - ${tx.description}: R$ ${tx.amount.toFixed(2)} (${tx.type})`);
    });
    
    console.log('\n✅ Banco de dados está funcionando corretamente!');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
