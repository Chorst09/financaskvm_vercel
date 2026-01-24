import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUserIds() {
  try {
    console.log('🔍 Verificando User IDs no banco...\n');
    
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      }
    });
    
    console.log(`👥 Total de usuários: ${users.length}\n`);
    
    for (const user of users) {
      console.log(`📧 ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Nome: ${user.name}`);
      
      // Contar dados de cada tabela
      const [
        bankAccounts,
        creditCards,
        vehicles,
        transactions,
        forecasts
      ] = await Promise.all([
        prisma.bankAccount.count({ where: { userId: user.id } }),
        prisma.creditCard.count({ where: { userId: user.id } }),
        prisma.vehicle.count({ where: { userId: user.id } }),
        prisma.transaction.count({ where: { userId: user.id } }),
        prisma.forecastItem.count({ where: { userId: user.id } })
      ]);
      
      const total = bankAccounts + creditCards + vehicles + transactions + forecasts;
      
      console.log(`   📊 Dados:`);
      console.log(`      Contas: ${bankAccounts}`);
      console.log(`      Cartões: ${creditCards}`);
      console.log(`      Veículos: ${vehicles}`);
      console.log(`      Transações: ${transactions}`);
      console.log(`      Previsões: ${forecasts}`);
      console.log(`      TOTAL: ${total}`);
      console.log('');
    }
    
    // Verificar se há dados órfãos (sem userId válido)
    console.log('🔍 Verificando dados órfãos...\n');
    
    const allUserIds = users.map(u => u.id);
    
    const orphanBankAccounts = await prisma.bankAccount.findMany({
      where: {
        userId: {
          notIn: allUserIds
        }
      },
      select: {
        id: true,
        userId: true,
        name: true
      }
    });
    
    if (orphanBankAccounts.length > 0) {
      console.log(`⚠️  ${orphanBankAccounts.length} contas bancárias órfãs encontradas:`);
      orphanBankAccounts.forEach(acc => {
        console.log(`   - ${acc.name} (userId: ${acc.userId})`);
      });
    } else {
      console.log('✅ Nenhuma conta bancária órfã');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserIds();
