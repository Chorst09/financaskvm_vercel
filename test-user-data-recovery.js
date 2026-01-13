// Test para verificar dados do usuário chorstconsult@gmail.com
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserData() {
  try {
    console.log('🔍 Verificando dados do usuário chorstconsult@gmail.com...');
    
    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            transactions: true,
            bankAccounts: true,
            creditCards: true,
            forecastItems: true,
            categories: true,
            investments: true,
            vehicles: true
          }
        }
      }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log('👤 Usuário encontrado:');
    console.log(`  ID: ${user.id}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Nome: ${user.name}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Status: ${user.status}`);
    console.log(`  License Status: ${user.licenseStatus}`);
    console.log(`  Criado em: ${user.createdAt}`);
    console.log(`  Atualizado em: ${user.updatedAt}`);
    
    console.log('\n📊 Contagem de dados:');
    console.log(`  Transações: ${user._count.transactions}`);
    console.log(`  Contas Bancárias: ${user._count.bankAccounts}`);
    console.log(`  Cartões de Crédito: ${user._count.creditCards}`);
    console.log(`  Previsões: ${user._count.forecastItems}`);
    console.log(`  Categorias: ${user._count.categories}`);
    console.log(`  Investimentos: ${user._count.investments}`);
    console.log(`  Veículos: ${user._count.vehicles}`);
    
    // Se não há dados, verificar se existem dados órfãos
    if (user._count.transactions === 0 && user._count.bankAccounts === 0) {
      console.log('\n🔍 Verificando dados órfãos...');
      
      // Buscar dados que podem ter perdido a referência do usuário
      const allTransactions = await prisma.transaction.findMany({
        select: {
          id: true,
          userId: true,
          description: true,
          amount: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      });
      
      console.log(`\n📋 Últimas 10 transações no sistema:`);
      allTransactions.forEach((t, index) => {
        console.log(`  ${index + 1}. ${t.description} - R$ ${t.amount} (User: ${t.userId?.slice(-8) || 'NULL'})`);
      });
      
      const allBankAccounts = await prisma.bankAccount.findMany({
        select: {
          id: true,
          userId: true,
          name: true,
          balance: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      });
      
      console.log(`\n🏦 Últimas 10 contas bancárias no sistema:`);
      allBankAccounts.forEach((acc, index) => {
        console.log(`  ${index + 1}. ${acc.name} - R$ ${acc.balance} (User: ${acc.userId?.slice(-8) || 'NULL'})`);
      });
    }
    
    // Verificar se há outros usuários com dados similares
    console.log('\n👥 Outros usuários no sistema:');
    const otherUsers = await prisma.user.findMany({
      where: {
        email: { not: 'chorstconsult@gmail.com' }
      },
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
    
    otherUsers.forEach(u => {
      console.log(`  ${u.name} (${u.email}): ${u._count.transactions} trans, ${u._count.bankAccounts} contas, ${u._count.creditCards} cartões`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserData();