import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listExpenses() {
  try {
    const expenses = await prisma.vehicleExpense.findMany({
      where: {
        vehicle: {
          user: {
            email: 'chorstconsult@gmail.com'
          }
        }
      },
      include: {
        vehicle: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    console.log(`\n🚗 Total de despesas: ${expenses.length}\n`);
    
    const fuel = expenses.filter(e => e.type === 'fuel');
    const maintenance = expenses.filter(e => e.type === 'maintenance');
    
    console.log(`⛽ Abastecimentos: ${fuel.length}`);
    console.log(`🔧 Manutenções: ${maintenance.length}\n`);
    
    console.log('📋 Últimas 10 despesas:');
    expenses.slice(0, 10).forEach((e, i) => {
      const icon = e.type === 'fuel' ? '⛽' : '🔧';
      console.log(`${i + 1}. ${icon} ${e.description}`);
      console.log(`   Valor: R$ ${e.amount.toFixed(2)}`);
      console.log(`   Data: ${new Date(e.date).toLocaleDateString('pt-BR')}`);
      if (e.odometer) console.log(`   Km: ${e.odometer}`);
      if (e.quantity) console.log(`   Litros: ${e.quantity.toFixed(2)}L`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listExpenses();
