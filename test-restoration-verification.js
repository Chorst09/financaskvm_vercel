// Script para verificar se a restauração realmente funcionou
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyRestoration() {
  try {
    console.log('🔍 VERIFICANDO RESTAURAÇÃO REAL...');
    console.log('=' .repeat(60));
    
    const userId = 'cmk2t9dep00005eiuri6el19b'; // Carlos
    
    // Verificar dados ANTES e DEPOIS da restauração
    console.log('👤 Usuário:', userId);
    
    // 1. Contar dados atuais
    const currentCounts = {
      transactions: await prisma.transaction.count({ where: { userId } }),
      bankAccounts: await prisma.bankAccount.count({ where: { userId } }),
      creditCards: await prisma.creditCard.count({ where: { userId } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId } }),
      categories: await prisma.category.count({ where: { userId } }),
      vehicles: await prisma.vehicle.count({ where: { userId } }),
      investments: await prisma.investment.count({ where: { userId } })
    };
    
    console.log('\n📊 DADOS ATUAIS NO BANCO:');
    Object.entries(currentCounts).forEach(([key, count]) => {
      console.log(`  ${key}: ${count}`);
    });
    
    // 2. Verificar dados específicos das últimas horas
    const recentData = await prisma.transaction.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Últimas 24 horas
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });
    
    console.log('\n🕐 TRANSAÇÕES CRIADAS NAS ÚLTIMAS 24H:');
    if (recentData.length === 0) {
      console.log('  ❌ Nenhuma transação criada recentemente');
    } else {
      recentData.forEach((t, i) => {
        console.log(`  ${i+1}. ${t.description} - R$ ${t.amount} (${new Date(t.createdAt).toLocaleString()})`);
      });
    }
    
    // 3. Verificar contas bancárias específicas do backup
    const backupAccountIds = [
      '2636e3cf-e0e5-4404-be41-deb8e0c5dac9',
      '8b2a04eb-5109-49d2-8238-4530f05b8f3e', 
      '99059585-f8b0-488f-bd75-e30561f1929e'
    ];
    
    console.log('\n🏦 VERIFICANDO CONTAS ESPECÍFICAS DO BACKUP:');
    for (const accountId of backupAccountIds) {
      const account = await prisma.bankAccount.findUnique({
        where: { id: accountId }
      });
      
      if (account) {
        console.log(`  ✅ ${account.name} (${accountId}) - Usuário: ${account.userId}`);
        if (account.userId !== userId) {
          console.log(`    ⚠️ PROBLEMA: Conta pertence a outro usuário!`);
        }
      } else {
        console.log(`  ❌ Conta ${accountId} não encontrada`);
      }
    }
    
    // 4. Verificar se há dados duplicados
    console.log('\n🔍 VERIFICANDO DUPLICATAS:');
    
    const duplicateTransactions = await prisma.$queryRaw`
      SELECT description, amount, COUNT(*) as count 
      FROM transactions 
      WHERE "userId" = ${userId}
      GROUP BY description, amount 
      HAVING COUNT(*) > 1
    `;
    
    if (duplicateTransactions.length > 0) {
      console.log('  ⚠️ Transações duplicadas encontradas:');
      duplicateTransactions.forEach((dup, i) => {
        console.log(`    ${i+1}. ${dup.description} - R$ ${dup.amount} (${dup.count}x)`);
      });
    } else {
      console.log('  ✅ Nenhuma duplicata encontrada');
    }
    
    // 5. Verificar previsões específicas
    const sampleForecasts = await prisma.forecastItem.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' }
    });
    
    console.log('\n📊 AMOSTRA DE PREVISÕES:');
    if (sampleForecasts.length === 0) {
      console.log('  ❌ Nenhuma previsão encontrada');
    } else {
      sampleForecasts.forEach((f, i) => {
        console.log(`  ${i+1}. ${f.description} - R$ ${f.amount} (${f.type})`);
      });
    }
    
    // 6. Verificar se o problema é de isolamento de usuário
    console.log('\n👥 VERIFICANDO ISOLAMENTO DE USUÁRIO:');
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        _count: {
          select: {
            transactions: true,
            bankAccounts: true,
            creditCards: true
          }
        }
      }
    });
    
    allUsers.forEach(user => {
      const isTarget = user.id === userId;
      console.log(`  ${isTarget ? '🎯' : '👤'} ${user.name} (${user.email})`);
      console.log(`      ID: ${user.id}`);
      console.log(`      Dados: ${user._count.transactions} trans, ${user._count.bankAccounts} contas, ${user._count.creditCards} cartões`);
      
      if (isTarget && (user._count.transactions === 0 || user._count.bankAccounts === 0)) {
        console.log('      ❌ PROBLEMA: Usuário alvo não tem dados!');
      }
    });
    
    // 7. DIAGNÓSTICO FINAL
    console.log('\n🎯 DIAGNÓSTICO:');
    
    if (currentCounts.transactions >= 11 && currentCounts.bankAccounts >= 3) {
      console.log('  ✅ Dados foram restaurados com sucesso no banco');
      console.log('  🔍 Problema pode ser no frontend/cache');
    } else {
      console.log('  ❌ Dados NÃO foram restaurados corretamente');
      console.log('  🔧 Necessário investigar a API de restauração');
    }
    
    if (recentData.length === 0) {
      console.log('  ⚠️ Nenhum dado foi criado recentemente');
      console.log('  💡 Restauração pode não ter executado');
    }
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyRestoration();