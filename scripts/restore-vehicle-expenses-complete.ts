import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function restoreVehicleExpenses() {
  try {
    console.log('🔄 RESTAURANDO DESPESAS DE VEÍCULOS COMPLETAS\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    // Buscar veículo
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id }
    });
    
    if (vehicles.length === 0) {
      console.log('❌ Nenhum veículo encontrado!');
      return;
    }
    
    const vehicle = vehicles[0];
    console.log(`✅ Veículo: ${vehicle.name} (${vehicle.licensePlate})\n`);
    
    // Limpar despesas antigas
    console.log('🧹 Limpando despesas antigas...');
    await prisma.vehicleExpense.deleteMany({
      where: { userId: user.id }
    });
    console.log('  ✅ Despesas limpas\n');
    
    // Carregar backup completo
    const backupPath = path.join(process.cwd(), 'public', 'Backup', 'vehicle-expenses-backup.json');
    const expenses = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log(`📥 Backup carregado: ${expenses.length} despesas\n`);
    
    console.log('⛽ Restaurando despesas...');
    let count = 0;
    
    for (const e of expenses) {
      try {
        await prisma.vehicleExpense.create({
          data: {
            userId: user.id,
            familyId: null,
            vehicleId: vehicle.id,
            description: e.description || 'Abastecimento',
            amount: parseFloat(e.amount),
            date: new Date(e.date),
            type: e.expenseType || e.type || 'fuel',
            odometer: e.odometer ? parseInt(e.odometer) : null,
            quantity: e.liters ? parseFloat(e.liters) : null,
            pricePerLiter: e.pricePerLiter ? parseFloat(e.pricePerLiter) : (e.liters && e.amount ? parseFloat(e.amount) / parseFloat(e.liters) : null),
            fuelType: e.fuelType || null,
            station: e.station || null,
            maintenanceType: e.maintenanceType || null,
          }
        });
        count++;
        
        if (count % 10 === 0) {
          console.log(`  ✅ ${count} despesas restauradas...`);
        }
      } catch (error: any) {
        console.log(`  ⚠️ Erro: ${error.message.substring(0, 80)}`);
      }
    }
    
    console.log(`\n✅ Total: ${count} despesas restauradas!\n`);
    
    // Verificar resultado
    const total = await prisma.vehicleExpense.count({
      where: { userId: user.id }
    });
    
    console.log(`📊 Despesas no banco: ${total}\n`);
    
    // Mostrar algumas despesas
    const sample = await prisma.vehicleExpense.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 3
    });
    
    console.log('📋 Últimas 3 despesas:');
    sample.forEach((e, i) => {
      console.log(`  ${i + 1}. ${e.description} - R$ ${e.amount}`);
      console.log(`     Data: ${e.date.toLocaleDateString('pt-BR')}`);
      console.log(`     Odômetro: ${e.odometer || '-'} km`);
      console.log(`     Litros: ${e.quantity || '-'} L`);
      console.log(`     R$/Litro: ${e.pricePerLiter ? `R$ ${e.pricePerLiter.toFixed(2)}` : '-'}`);
      console.log(`     Posto: ${e.station || '-'}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreVehicleExpenses();
