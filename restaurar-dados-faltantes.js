const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function main() {
  console.log('📦 Carregando backup...');
  const backup = JSON.parse(fs.readFileSync('Backup/financas-zen-backup-2026-02-11.json', 'utf8'));
  
  console.log('�� Dados no backup:');
  console.log('  - Cartões de crédito:', backup.creditCards?.length || 0);
  console.log('  - Veículos:', backup.vehicles?.length || 0);
  console.log('  - Despesas de veículos:', backup.vehicleExpenses?.length || 0);
  console.log('');
  
  // Restaurar cartões de crédito
  if (backup.creditCards && backup.creditCards.length > 0) {
    console.log('💳 Restaurando cartões de crédito...');
    for (const card of backup.creditCards) {
      try {
        const data = {
          name: card.name,
          lastFourDigits: card.lastFourDigits,
          limit: card.limit,
          closingDay: card.closingDay,
          dueDay: card.dueDay,
          userId: card.userId,
          createdAt: card.createdAt ? new Date(card.createdAt) : new Date(),
          updatedAt: card.updatedAt ? new Date(card.updatedAt) : new Date(),
        };
        
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: data,
          create: { id: card.id, ...data },
        });
        console.log('  ✅', card.name);
      } catch (error) {
        console.error('  ❌', card.name, '-', error.message);
      }
    }
  }
  
  // Restaurar veículos
  if (backup.vehicles && backup.vehicles.length > 0) {
    console.log('\n🚗 Restaurando veículos...');
    for (const vehicle of backup.vehicles) {
      try {
        const data = {
          name: vehicle.name,
          brand: vehicle.brand,
          model: vehicle.model,
          year: vehicle.year,
          plate: vehicle.plate,
          userId: vehicle.userId,
          createdAt: vehicle.createdAt ? new Date(vehicle.createdAt) : new Date(),
          updatedAt: vehicle.updatedAt ? new Date(vehicle.updatedAt) : new Date(),
        };
        
        await prisma.vehicle.upsert({
          where: { id: vehicle.id },
          update: data,
          create: { id: vehicle.id, ...data },
        });
        console.log('  ✅', vehicle.name);
      } catch (error) {
        console.error('  ❌', vehicle.name, '-', error.message);
      }
    }
  }
  
  // Restaurar despesas de veículos
  if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
    console.log('\n⛽ Restaurando despesas de veículos...');
    let count = 0;
    for (const expense of backup.vehicleExpenses) {
      try {
        const data = {
          type: expense.type,
          description: expense.description,
          amount: expense.amount,
          date: expense.date ? new Date(expense.date) : new Date(),
          vehicleId: expense.vehicleId,
          userId: expense.userId,
          createdAt: expense.createdAt ? new Date(expense.createdAt) : new Date(),
          updatedAt: expense.updatedAt ? new Date(expense.updatedAt) : new Date(),
        };
        
        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: data,
          create: { id: expense.id, ...data },
        });
        count++;
        if (count % 10 === 0) {
          process.stdout.write(`  ${count}/${backup.vehicleExpenses.length}\r`);
        }
      } catch (error) {
        console.error('  ❌', expense.id, '-', error.message);
      }
    }
    console.log(`  ✅ ${count} despesas restauradas`);
  }
  
  console.log('\n✅ Restauração dos dados faltantes concluída!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
