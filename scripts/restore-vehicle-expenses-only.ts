#!/usr/bin/env npx tsx

/**
 * Script para restaurar APENAS as despesas de veículos que estão faltando
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function restoreVehicleExpensesOnly() {
  console.log('🔧 Restaurando despesas de veículos...\n');

  try {
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);

    // Buscar veículo existente
    const vehicle = await prisma.vehicle.findFirst({
      where: { userId: user.id }
    });

    if (!vehicle) {
      throw new Error('Nenhum veículo encontrado para associar as despesas');
    }

    console.log(`🚗 Veículo encontrado: ${vehicle.name} (${vehicle.brand} ${vehicle.model})`);

    // Ler backup
    const backupPath = 'Backup/financas-zen-backup-2026-01-20.json';
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));

    console.log(`📁 Backup carregado: ${backupData.stats.vehicleExpenses} despesas de veículos`);

    // Verificar despesas atuais
    const currentExpenses = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });

    console.log(`📊 Despesas atuais no banco: ${currentExpenses}`);

    if (currentExpenses > 0) {
      console.log('⚠️ Já existem despesas. Limpando primeiro...');
      await prisma.vehicleExpense.deleteMany({
        where: { userId: user.id }
      });
      console.log('✅ Despesas antigas removidas');
    }

    // Restaurar despesas de veículos
    let restored = 0;
    const vehicleExpenses = backupData.vehicleExpenses || [];

    console.log(`\n🔄 Restaurando ${vehicleExpenses.length} despesas...`);

    for (const expense of vehicleExpenses) {
      try {
        await prisma.vehicleExpense.create({
          data: {
            userId: user.id,
            vehicleId: vehicle.id, // Associar ao veículo existente
            type: expense.type || 'maintenance',
            description: expense.description || 'Despesa importada',
            amount: parseFloat(expense.amount) || 0,
            date: expense.date ? new Date(expense.date) : new Date(),
            odometer: expense.mileage ? parseInt(expense.mileage) : null,
            fuelType: expense.fuelType || null,
            quantity: expense.quantity ? parseFloat(expense.quantity) : null,
            pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null,
            createdAt: expense.createdAt ? new Date(expense.createdAt) : new Date(),
            updatedAt: expense.updatedAt ? new Date(expense.updatedAt) : new Date()
          }
        });
        restored++;
        
        if (restored % 5 === 0) {
          console.log(`   ✅ ${restored} despesas restauradas...`);
        }
      } catch (error) {
        console.error(`   ❌ Erro ao restaurar despesa: ${error}`);
      }
    }

    console.log(`\n✅ RESTAURAÇÃO CONCLUÍDA:`);
    console.log(`   📊 Despesas restauradas: ${restored}`);
    console.log(`   🚗 Veículo: ${vehicle.name}`);
    console.log(`   👤 Usuário: ${user.email}`);

    // Verificar resultado
    const finalCount = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });

    console.log(`\n🔍 VERIFICAÇÃO FINAL:`);
    console.log(`   📊 Total de despesas no banco: ${finalCount}`);

    if (finalCount === restored) {
      console.log('✅ Restauração bem-sucedida!');
    } else {
      console.log('⚠️ Possível inconsistência nos dados');
    }

    return { restored, finalCount };

  } catch (error) {
    console.error('❌ Erro na restauração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreVehicleExpensesOnly()
    .then(({ restored, finalCount }) => {
      console.log(`\n🎉 Sucesso! ${restored} despesas restauradas (${finalCount} no banco)`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Falha na restauração:', error.message);
      process.exit(1);
    });
}

export { restoreVehicleExpensesOnly };