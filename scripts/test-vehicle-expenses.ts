#!/usr/bin/env tsx

/**
 * Script para testar despesas de veículos com sistema de famílias
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🚗 Testando despesas de veículos com sistema de famílias...\n');

  const testEmail = `test-vehicle-${Date.now()}@example.com`;
  const testName = 'Usuário Teste Veículo';

  try {
    // 1. Criar usuário de teste
    console.log('👤 Criando usuário de teste...');
    const hashedPassword = await bcrypt.hash('teste123', 10);
    
    const user = await prisma.user.create({
      data: {
        name: testName,
        email: testEmail,
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Usuário criado: ${user.name} (${user.email}) - ID: ${user.id}`);

    // 2. Criar família automaticamente
    const { createDefaultFamily } = await import('../src/lib/family-helper');
    const family = await createDefaultFamily(user.id, user.name || undefined);
    console.log(`✅ Família criada: ${family.name} (${family.id})`);

    // 3. Criar veículo
    const vehicle = await prisma.vehicle.create({
      data: {
        userId: user.id,
        familyId: family.id,
        name: 'Carro Teste',
        brand: 'Toyota',
        model: 'Corolla',
        year: 2020,
        licensePlate: 'ABC-1234',
        plate: 'ABC-1234',
      },
    });

    console.log(`✅ Veículo criado: ${vehicle.name} (${vehicle.licensePlate})`);

    // 4. Testar função de família com despesas de veículos
    console.log('\n⛽ Testando criação de despesa de veículo...');
    
    const { getEffectiveFamilyIdWithSharedAccess } = await import('../src/lib/shared-access-helper');

    // Simular o que a API faz
    const { familyId, access } = await getEffectiveFamilyIdWithSharedAccess(user.id);
    
    console.log(`  - FamilyId obtido: ${familyId}`);
    console.log(`  - Pode editar: ${access.canEdit}`);

    if (access.canEdit) {
      // Criar despesa de abastecimento
      const expense = await prisma.vehicleExpense.create({
        data: {
          userId: user.id,
          familyId,
          vehicleId: vehicle.id,
          description: 'Abastecimento Teste',
          amount: 150.50,
          type: 'fuel',
          date: new Date(),
          odometer: 50000,
          fuelType: 'gasoline',
          quantity: 30.5,
          pricePerLiter: 4.93,
        },
      });

      console.log(`✅ Despesa de abastecimento criada: ${expense.description} - R$ ${expense.amount}`);
      console.log(`  - Tipo: ${expense.type}`);
      console.log(`  - Litros: ${expense.quantity}`);
      console.log(`  - Preço/L: R$ ${expense.pricePerLiter}`);
      console.log(`  - Odômetro: ${expense.odometer} km`);

      // 5. Testar busca de despesas
      console.log('\n🔍 Testando busca de despesas...');
      
      const expenses = await prisma.vehicleExpense.findMany({
        where: { familyId },
        include: {
          vehicle: {
            select: {
              name: true,
              licensePlate: true
            }
          }
        }
      });

      console.log(`✅ Despesas encontradas: ${expenses.length}`);
      expenses.forEach((exp, index) => {
        console.log(`  ${index + 1}. ${exp.description} - R$ ${exp.amount} (${exp.vehicle?.name})`);
      });

      // 6. Testar busca de veículos
      console.log('\n🚗 Testando busca de veículos...');
      
      const vehicles = await prisma.vehicle.findMany({
        where: { familyId }
      });

      console.log(`✅ Veículos encontrados: ${vehicles.length}`);
      vehicles.forEach((veh, index) => {
        console.log(`  ${index + 1}. ${veh.name} - ${veh.brand} ${veh.model} (${veh.licensePlate})`);
      });

    } else {
      console.log('❌ Usuário não pode editar');
    }

    // 7. Limpeza
    console.log('\n🧹 Limpando dados de teste...');
    
    await prisma.vehicleExpense.deleteMany({ where: { familyId } });
    await prisma.vehicle.deleteMany({ where: { familyId } });
    await prisma.familyMember.deleteMany({ where: { userId: user.id } });
    await prisma.family.delete({ where: { id: family.id } });
    await prisma.user.delete({ where: { id: user.id } });

    console.log('✅ Dados de teste removidos com sucesso');

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('✅ Sistema de despesas de veículos está funcionando com famílias');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    
    try {
      await prisma.user.deleteMany({ where: { email: testEmail } });
    } catch (cleanupError) {
      console.error('❌ Erro na limpeza:', cleanupError);
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}