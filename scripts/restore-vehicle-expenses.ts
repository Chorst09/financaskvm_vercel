import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

async function restoreVehicleExpenses() {
  console.log('🚗 Restaurando despesas de veículos...\n');

  // Load backup file
  const backupPath = path.join(__dirname, '..', 'Backup', 'financas-zen-backup-2026-02-05.json');
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

  const vehicleExpenses = backupData.vehicleExpenses || [];
  console.log(`📋 Total de despesas de veículos no backup: ${vehicleExpenses.length}`);

  let restored = 0;
  let existing = 0;
  let errors = 0;

  for (const expense of vehicleExpenses) {
    try {
      // Check if expense already exists
      const existingExpense = await prisma.vehicleExpense.findUnique({
        where: { id: expense.id },
      });

      if (existingExpense) {
        // Update existing expense
        await prisma.vehicleExpense.update({
          where: { id: expense.id },
          data: {
            description: expense.description,
            amount: expense.amount,
            type: expense.type,
            date: new Date(expense.date),
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity: expense.quantity,
            pricePerLiter: expense.pricePerLiter,
            maintenanceType: expense.maintenanceType,
            station: expense.station,
            updatedAt: new Date(),
          },
        });
        existing++;
        console.log(`   ✓ Atualizado: ${expense.id} - ${expense.description} (${expense.date.split('T')[0]})`);
      } else {
        // Create new expense
        await prisma.vehicleExpense.create({
          data: {
            id: expense.id,
            userId: expense.userId,
            vehicleId: expense.vehicleId,
            description: expense.description,
            amount: expense.amount,
            type: expense.type,
            date: new Date(expense.date),
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity: expense.quantity,
            pricePerLiter: expense.pricePerLiter,
            maintenanceType: expense.maintenanceType,
            station: expense.station,
            familyId: expense.familyId,
            createdAt: new Date(expense.createdAt),
            updatedAt: new Date(expense.updatedAt),
          },
        });
        restored++;
        console.log(`   ✓ Criado: ${expense.id} - ${expense.description} (${expense.date.split('T')[0]})`);
      }
    } catch (error: any) {
      errors++;
      console.log(`   ✗ Erro: ${expense.id} - ${error.message}`);
    }
  }

  console.log(`\n📊 Resumo:`);
  console.log(`   - Criados: ${restored}`);
  console.log(`   - Atualizados: ${existing}`);
  console.log(`   - Erros: ${errors}`);
  console.log(`   - Total processados: ${restored + existing + errors}`);

  // Verify total in database
  const totalInDb = await prisma.vehicleExpense.count();
  console.log(`\n✅ Total de despesas de veículos no banco: ${totalInDb}`);
}

restoreVehicleExpenses()
  .catch((e) => {
    console.error('Erro fatal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
