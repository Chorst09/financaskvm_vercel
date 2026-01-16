import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

// Mapeamento de tipos de combustível
const fuelTypeMap: Record<string, string> = {
  'additive_gasoline': 'gasoline',
  'premium_gasoline': 'gasoline',
  'gasoline': 'gasoline',
  'ethanol': 'ethanol',
  'diesel': 'diesel'
};

async function importVehicleExpenses() {
  try {
    console.log('📦 Carregando despesas de veículos...');
    const expenses = JSON.parse(fs.readFileSync('vehicle-expenses-backup.json', 'utf-8'));
    
    // Buscar o usuário
    const user = await prisma.user.findFirst({
      where: {
        email: 'chorstconsult@gmail.com'
      }
    });

    if (!user) {
      console.error('❌ Usuário não encontrado');
      return;
    }

    console.log(`✅ Usuário encontrado: ${user.email}`);

    // Buscar o veículo
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        userId: user.id
      }
    });

    if (!vehicle) {
      console.error('❌ Veículo não encontrado');
      return;
    }

    console.log(`✅ Veículo encontrado: ${vehicle.name} (${vehicle.licensePlate})`);
    console.log(`\n🚗 Importando ${expenses.length} despesa(s)...\n`);

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (const expense of expenses) {
      try {
        // Verificar se já existe
        const existing = await prisma.vehicleExpense.findFirst({
          where: {
            userId: user.id,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            date: new Date(expense.date)
          }
        });

        if (existing) {
          console.log(`⏭️  Pulando: ${expense.description} (já existe)`);
          skipped++;
          continue;
        }

        // Mapear tipo de despesa
        let type = 'other';
        if (expense.expenseType === 'fuel') {
          type = 'fuel';
        } else if (expense.expenseType === 'maintenance') {
          type = 'maintenance';
        }

        // Mapear tipo de combustível
        const fuelType = expense.fuelType ? fuelTypeMap[expense.fuelType] || null : null;

        // Calcular preço por litro se tiver litros
        let pricePerLiter = null;
        if (expense.liters && expense.amount) {
          pricePerLiter = expense.amount / expense.liters;
        }

        // Criar despesa
        await prisma.vehicleExpense.create({
          data: {
            userId: user.id,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            type: type,
            date: new Date(expense.date),
            odometer: expense.odometer || null,
            fuelType: fuelType,
            quantity: expense.liters || null,
            pricePerLiter: pricePerLiter,
          }
        });

        console.log(`✅ Importado: ${expense.description} - R$ ${expense.amount} (${new Date(expense.date).toLocaleDateString('pt-BR')})`);
        imported++;

      } catch (error) {
        console.error(`❌ Erro ao importar: ${expense.description}`, error);
        errors++;
      }
    }

    console.log(`\n📊 Resumo da Importação:`);
    console.log(`   ✅ Importadas: ${imported}`);
    console.log(`   ⏭️  Puladas: ${skipped}`);
    console.log(`   ❌ Erros: ${errors}`);
    console.log(`   📝 Total: ${expenses.length}`);

    // Verificar total no banco
    const totalInDb = await prisma.vehicleExpense.count({
      where: {
        userId: user.id,
        vehicleId: vehicle.id
      }
    });

    console.log(`\n🚗 Total de despesas no banco: ${totalInDb}`);

    // Mostrar estatísticas
    const totalFuel = await prisma.vehicleExpense.aggregate({
      where: {
        userId: user.id,
        vehicleId: vehicle.id,
        type: 'fuel'
      },
      _sum: {
        amount: true,
        quantity: true
      },
      _count: true
    });

    const totalMaintenance = await prisma.vehicleExpense.aggregate({
      where: {
        userId: user.id,
        vehicleId: vehicle.id,
        type: 'maintenance'
      },
      _sum: {
        amount: true
      },
      _count: true
    });

    console.log(`\n⛽ Abastecimentos:`);
    console.log(`   Quantidade: ${totalFuel._count}`);
    console.log(`   Total gasto: R$ ${(totalFuel._sum.amount || 0).toFixed(2)}`);
    console.log(`   Total litros: ${(totalFuel._sum.quantity || 0).toFixed(2)}L`);

    console.log(`\n🔧 Manutenções:`);
    console.log(`   Quantidade: ${totalMaintenance._count}`);
    console.log(`   Total gasto: R$ ${(totalMaintenance._sum.amount || 0).toFixed(2)}`);

  } catch (error) {
    console.error('❌ Erro ao importar despesas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

importVehicleExpenses();
