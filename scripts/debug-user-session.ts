import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugUserSession() {
  try {
    console.log('🔍 Investigando problema de carregamento de dados...');
    console.log('');
    
    // Verificar todos os usuários
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true
      }
    });
    
    console.log('👥 Todos os usuários no banco:');
    allUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.id}) - ${user.role} - ${user.status}`);
    });
    console.log('');
    
    // Verificar especificamente o usuário chorstconsult@gmail.com
    const targetUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!targetUser) {
      console.log('❌ Usuário chorstconsult@gmail.com não encontrado!');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log(`   ID: ${targetUser.id}`);
    console.log(`   Email: ${targetUser.email}`);
    console.log(`   Nome: ${targetUser.name}`);
    console.log(`   Role: ${targetUser.role}`);
    console.log(`   Status: ${targetUser.status}`);
    console.log('');
    
    // Verificar dados do usuário
    const [
      categories,
      bankAccounts,
      creditCards,
      vehicles,
      transactions,
      forecastItems,
      vehicleExpenses
    ] = await Promise.all([
      prisma.category.count({ where: { userId: targetUser.id } }),
      prisma.bankAccount.count({ where: { userId: targetUser.id } }),
      prisma.creditCard.count({ where: { userId: targetUser.id } }),
      prisma.vehicle.count({ where: { userId: targetUser.id } }),
      prisma.transaction.count({ where: { userId: targetUser.id } }),
      prisma.forecastItem.count({ where: { userId: targetUser.id } }),
      prisma.vehicleExpense.count({ where: { userId: targetUser.id } })
    ]);
    
    console.log('📊 Dados do usuário chorstconsult@gmail.com:');
    console.log(`   📁 Categorias: ${categories}`);
    console.log(`   🏦 Contas bancárias: ${bankAccounts}`);
    console.log(`   💳 Cartões de crédito: ${creditCards}`);
    console.log(`   🚗 Veículos: ${vehicles}`);
    console.log(`   💰 Transações: ${transactions}`);
    console.log(`   🔮 Previsões: ${forecastItems}`);
    console.log(`   ⛽ Despesas de veículos: ${vehicleExpenses}`);
    console.log('');
    
    // Verificar se há dados de outros usuários
    const otherUsersData = await Promise.all(
      allUsers.filter(u => u.id !== targetUser.id).map(async (user) => {
        const [cats, banks, cards, vehs, trans, forecasts, expenses] = await Promise.all([
          prisma.category.count({ where: { userId: user.id } }),
          prisma.bankAccount.count({ where: { userId: user.id } }),
          prisma.creditCard.count({ where: { userId: user.id } }),
          prisma.vehicle.count({ where: { userId: user.id } }),
          prisma.transaction.count({ where: { userId: user.id } }),
          prisma.forecastItem.count({ where: { userId: user.id } }),
          prisma.vehicleExpense.count({ where: { userId: user.id } })
        ]);
        
        return {
          user,
          data: { cats, banks, cards, vehs, trans, forecasts, expenses }
        };
      })
    );
    
    console.log('📊 Dados de outros usuários:');
    otherUsersData.forEach(({ user, data }) => {
      const total = data.cats + data.banks + data.cards + data.vehs + data.trans + data.forecasts + data.expenses;
      if (total > 0) {
        console.log(`   ${user.email}: ${total} registros totais`);
        console.log(`     - Categorias: ${data.cats}, Contas: ${data.banks}, Cartões: ${data.cards}`);
        console.log(`     - Veículos: ${data.vehs}, Transações: ${data.trans}, Previsões: ${data.forecasts}, Despesas: ${data.expenses}`);
      }
    });
    console.log('');
    
    // Verificar algumas transações específicas para debug
    if (transactions > 0) {
      const sampleTransactions = await prisma.transaction.findMany({
        where: { userId: targetUser.id },
        take: 3,
        select: {
          id: true,
          description: true,
          amount: true,
          type: true,
          date: true,
          userId: true
        }
      });
      
      console.log('💰 Amostra de transações:');
      sampleTransactions.forEach(t => {
        console.log(`   - ${t.description}: ${t.amount} (${t.type}) - User: ${t.userId}`);
      });
      console.log('');
    }
    
    // Verificar se há problemas de sessão/autenticação
    console.log('🔐 Dicas para resolver o problema:');
    console.log('   1. Verifique se está logado com o email correto: chorstconsult@gmail.com');
    console.log('   2. Limpe completamente os cookies do navegador');
    console.log('   3. Faça logout e login novamente');
    console.log('   4. Verifique se o servidor está rodando na porta correta');
    console.log('   5. Verifique se não há problemas de isolamento de dados por familyId');
    
  } catch (error) {
    console.error('❌ Erro durante a investigação:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugUserSession();