import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

type BackupVehicleExpense = {
  id: string;
  userId: string;
  vehicleId: string;
  description: string;
  amount: number;
  type: string;
  date: string;
  odometer: number | null;
  fuelType: string | null;
  quantity: number | null;
  pricePerLiter: number | null;
  createdAt: string;
  updatedAt: string;
  maintenanceType: string | null;
  station: string | null;
  familyId: string | null;
};

const normalizeStation = (value: string | null): string | null => {
  if (!value) return null;
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized.length > 0 ? normalized : null;
};

const buildExpenseKey = (expense: BackupVehicleExpense): string => {
  const dateKey = expense.date.split('T')[0];
  const odometerKey = expense.odometer ?? -1;
  const quantityKey = expense.type === 'fuel' ? (expense.quantity ?? -1) : -1;
  return [
    expense.vehicleId,
    dateKey,
    expense.amount,
    expense.type,
    odometerKey,
    quantityKey,
  ].join('|');
};

const scoreExpenseCompleteness = (expense: BackupVehicleExpense): number => {
  let score = 0;
  if (normalizeStation(expense.station)) score += 8;
  if (expense.fuelType && expense.fuelType.trim()) score += 4;
  if (expense.quantity !== null && expense.quantity !== 0) score += 2;
  if (expense.pricePerLiter !== null) score += 1;
  if (expense.odometer !== null) score += 1;
  if (expense.maintenanceType && expense.maintenanceType.trim()) score += 1;
  return score;
};

const dedupeExpenses = (expenses: BackupVehicleExpense[]): BackupVehicleExpense[] => {
  const dedupedMap = new Map<string, BackupVehicleExpense>();

  for (const expense of expenses) {
    const key = buildExpenseKey(expense);
    const current = dedupedMap.get(key);

    if (!current) {
      dedupedMap.set(key, expense);
      continue;
    }

    const newScore = scoreExpenseCompleteness(expense);
    const currentScore = scoreExpenseCompleteness(current);

    if (newScore > currentScore) {
      dedupedMap.set(key, expense);
      continue;
    }

    if (newScore === currentScore) {
      const newDate = new Date(expense.updatedAt || expense.createdAt || expense.date).getTime();
      const currentDate = new Date(current.updatedAt || current.createdAt || current.date).getTime();
      if (newDate > currentDate) {
        dedupedMap.set(key, expense);
      }
    }
  }

  return Array.from(dedupedMap.values());
};

async function restoreVehicleExpenses() {
  console.log('🚗 Restaurando despesas de veículos...\n');

  // Load backup file
  const backupPath = path.join(__dirname, '..', 'Backup', 'financas-zen-backup-2026-02-05.json');
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

  const vehicleExpenses: BackupVehicleExpense[] = backupData.vehicleExpenses || [];
  console.log(`📋 Total bruto no backup: ${vehicleExpenses.length}`);

  let restored = 0;
  let updated = 0;
  let deleted = 0;
  let errors = 0;

  const groupedByVehicle = new Map<string, BackupVehicleExpense[]>();
  for (const expense of vehicleExpenses) {
    if (!groupedByVehicle.has(expense.vehicleId)) {
      groupedByVehicle.set(expense.vehicleId, []);
    }
    groupedByVehicle.get(expense.vehicleId)!.push(expense);
  }

  for (const [vehicleId, rawExpenses] of groupedByVehicle) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { id: true, userId: true, name: true, model: true },
    });

    if (!vehicle) {
      console.log(`   ⚠️ Veículo não encontrado no banco: ${vehicleId}. Pulando ${rawExpenses.length} despesas.`);
      continue;
    }

    const dedupedExpenses = dedupeExpenses(rawExpenses);
    const dedupedIds = dedupedExpenses.map((e) => e.id);

    const deletedResult = await prisma.vehicleExpense.deleteMany({
      where: {
        vehicleId: vehicle.id,
        id: { notIn: dedupedIds },
      },
    });
    deleted += deletedResult.count;

    console.log(
      `\n🚙 ${vehicle.name} (${vehicle.model}) - backup: ${rawExpenses.length}, após deduplicação: ${dedupedExpenses.length}, removidos: ${deletedResult.count}`
    );

    for (const expense of dedupedExpenses) {
      try {
        const existedBefore = await prisma.vehicleExpense.findUnique({
          where: { id: expense.id },
          select: { id: true },
        });
        const station = normalizeStation(expense.station);
        const quantity = expense.type === 'fuel' ? expense.quantity : null;

        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: {
            userId: vehicle.userId,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            type: expense.type,
            date: new Date(expense.date),
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity,
            pricePerLiter: expense.pricePerLiter,
            maintenanceType: expense.maintenanceType,
            station,
            familyId: expense.familyId,
            updatedAt: new Date(),
          },
          create: {
            id: expense.id,
            userId: vehicle.userId,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            type: expense.type,
            date: new Date(expense.date),
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity,
            pricePerLiter: expense.pricePerLiter,
            maintenanceType: expense.maintenanceType,
            station,
            familyId: expense.familyId,
            createdAt: new Date(expense.createdAt),
            updatedAt: new Date(expense.updatedAt),
          },
        });

        if (existedBefore) {
          updated++;
        } else {
          restored++;
        }

        if (expense.type === 'fuel') {
          console.log(`   ✓ ${expense.date.split('T')[0]} | ${expense.id} | ${station || '-'} | odômetro ${expense.odometer ?? '-'}`);
        } else {
          console.log(`   ✓ ${expense.date.split('T')[0]} | ${expense.id} | ${expense.description}`);
        }
      } catch (error: any) {
        errors++;
        console.log(`   ✗ Erro: ${expense.id} - ${error.message}`);
      }
    }
  }

  console.log(`\n📊 Resumo:`);
  console.log(`   - Criados: ${restored}`);
  console.log(`   - Atualizados: ${updated}`);
  console.log(`   - Removidos (duplicados/extras): ${deleted}`);
  console.log(`   - Erros: ${errors}`);
  console.log(`   - Total processados: ${restored + updated + errors}`);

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
