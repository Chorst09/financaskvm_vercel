/**
 * Script para debugar a API de veículos
 * Execute: npx tsx SCRIPTS/debug-vehicles-api.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugVehiclesAPI() {
  console.log('🔍 Debugando API de Veículos...\n');

  try {
    // 1. Verificar conexão com banco
    console.log('1. Testando conexão com banco de dados...');
    await prisma.$connect();
    console.log('✅ Conexão com banco estabelecida\n');

    // 2. Listar usuários existentes
    console.log('2. Verificando usuários no banco...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        _count: {
          select: {
            vehicles: true
          }
        }
      }
    });
    
    console.log(`📊 Total de usuários: ${users.length}`);
    users.forEach(user => {
      console.log(`  - ${user.email} (${user.name}) - ${user._count.vehicles} veículos`);
    });
    console.log();

    // 3. Listar todos os veículos
    console.log('3. Verificando veículos no banco...');
    const vehicles = await prisma.vehicle.findMany({
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });

    console.log(`🚗 Total de veículos: ${vehicles.length}`);
    if (vehicles.length > 0) {
      vehicles.forEach(vehicle => {
        console.log(`  - ${vehicle.name} (${vehicle.brand} ${vehicle.model}) - Usuário: ${vehicle.user.email}`);
      });
    } else {
      console.log('  Nenhum veículo encontrado no banco');
    }
    console.log();

    // 4. Verificar schema da tabela Vehicle
    console.log('4. Verificando schema da tabela Vehicle...');
    const vehicleFields = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'Vehicle' 
      ORDER BY ordinal_position;
    `;
    
    console.log('📋 Campos da tabela Vehicle:');
    console.table(vehicleFields);

    // 5. Testar criação de veículo (simulação)
    console.log('5. Testando estrutura de dados para criação...');
    const testVehicleData = {
      name: 'Teste Veículo',
      brand: 'Toyota',
      model: 'Corolla',
      year: 2020,
      plate: 'ABC-1234',
      color: 'Branco',
      purchaseOdometer: 50000,
      photoUrl: null,
      logoKey: null,
    };

    console.log('📝 Dados de teste:');
    console.log(JSON.stringify(testVehicleData, null, 2));

    // Verificar se há um usuário para testar
    if (users.length > 0) {
      const testUser = users[0];
      console.log(`\n6. Simulando criação para usuário: ${testUser.email}`);
      
      try {
        const newVehicle = await prisma.vehicle.create({
          data: {
            ...testVehicleData,
            userId: testUser.id,
            licensePlate: testVehicleData.plate, // Compatibilidade
          }
        });
        
        console.log('✅ Veículo de teste criado com sucesso:');
        console.log(`   ID: ${newVehicle.id}`);
        console.log(`   Nome: ${newVehicle.name}`);
        
        // Remover o veículo de teste
        await prisma.vehicle.delete({
          where: { id: newVehicle.id }
        });
        console.log('🗑️ Veículo de teste removido');
        
      } catch (createError) {
        console.error('❌ Erro ao criar veículo de teste:', createError);
      }
    }

    console.log('\n✅ Debug concluído!');

  } catch (error) {
    console.error('❌ Erro durante debug:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar debug
debugVehiclesAPI();