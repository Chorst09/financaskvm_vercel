#!/usr/bin/env npx tsx

/**
 * Script para testar as APIs de veículos e despesas diretamente
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function testVehicleAPIs() {
  console.log('🧪 TESTANDO APIs DE VEÍCULOS E DESPESAS\n');

  try {
    // 1. Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);
    console.log(`🆔 User ID: ${user.id}\n`);

    // 2. Testar dados de veículos no banco
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id }
    });

    console.log('🚗 VEÍCULOS NO BANCO:');
    console.log(`   Total: ${vehicles.length}`);
    
    if (vehicles.length > 0) {
      vehicles.forEach(vehicle => {
        console.log(`   - ${vehicle.name}: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
        console.log(`     ID: ${vehicle.id}`);
        console.log(`     Placa: ${vehicle.licensePlate || vehicle.plate || 'N/A'}`);
        console.log(`     Cor: ${vehicle.color || 'N/A'}`);
      });
    }

    // 3. Testar formato esperado pela API
    console.log('\n📋 FORMATO PARA API /api/vehicles:');
    const formattedVehicles = vehicles.map(v => ({
      id: v.id,
      name: v.name,
      brand: v.brand,
      model: v.model,
      year: v.year,
      plate: v.plate || v.licensePlate,
      color: v.color || undefined,
      purchaseOdometer: v.purchaseOdometer || undefined,
      photoUrl: v.photoUrl || undefined,
      logoKey: v.logoKey || undefined
    }));
    
    console.log(JSON.stringify(formattedVehicles, null, 2));

    // 4. Testar dados de despesas no banco
    const expenses = await prisma.vehicleExpense.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 5
    });

    console.log('\n⛽ DESPESAS DE VEÍCULOS NO BANCO:');
    console.log(`   Total: ${expenses.length}`);
    
    if (expenses.length > 0) {
      expenses.forEach(expense => {
        console.log(`   - ${expense.description}: R$ ${expense.amount}`);
        console.log(`     Data: ${expense.date.toISOString().split('T')[0]}`);
        console.log(`     Tipo: ${expense.type}`);
        console.log(`     Veículo ID: ${expense.vehicleId}`);
        console.log(`     Odômetro: ${expense.odometer || 'N/A'}`);
      });
    }

    // 5. Testar formato esperado pela API
    console.log('\n📋 FORMATO PARA API /api/vehicle-expenses:');
    const formattedExpenses = expenses.map(e => ({
      id: e.id,
      vehicleId: e.vehicleId,
      description: e.description,
      amount: e.amount,
      expenseType: e.type, // 'fuel', 'maintenance', 'documents', 'insurance', 'other'
      date: e.date.toISOString(),
      odometer: e.odometer || undefined,
      fuelType: e.fuelType || undefined,
      liters: e.quantity || undefined,
      pricePerLiter: e.pricePerLiter || undefined
    }));
    
    console.log(JSON.stringify(formattedExpenses.slice(0, 2), null, 2));

    // 6. Verificar se há problemas de mapeamento
    console.log('\n🔍 VERIFICAÇÃO DE CAMPOS:');
    
    if (vehicles.length > 0) {
      const v = vehicles[0];
      console.log('Veículo - Campos disponíveis:');
      console.log(`   licensePlate: ${v.licensePlate}`);
      console.log(`   plate: ${(v as any).plate}`);
      console.log(`   color: ${v.color}`);
      console.log(`   purchaseOdometer: ${v.purchaseOdometer}`);
    }

    if (expenses.length > 0) {
      const e = expenses[0];
      console.log('Despesa - Campos disponíveis:');
      console.log(`   type: ${e.type}`);
      console.log(`   quantity: ${e.quantity}`);
      console.log(`   fuelType: ${e.fuelType}`);
      console.log(`   odometer: ${e.odometer}`);
    }

    return {
      vehicles: vehicles.length,
      expenses: expenses.length,
      success: true
    };

  } catch (error) {
    console.error('❌ Erro no teste:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  testVehicleAPIs()
    .then((result) => {
      console.log('\n✅ Teste concluído!');
      console.log(`📊 Veículos: ${result.vehicles}, Despesas: ${result.expenses}`);
    })
    .catch((error) => {
      console.error('\n❌ Falha no teste:', error);
      process.exit(1);
    });
}

export { testVehicleAPIs };