// Script para transferir o veículo para o usuário correto
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function transferVehicle() {
  try {
    console.log('🔄 TRANSFERINDO VEÍCULO PARA O USUÁRIO CORRETO...');
    console.log('=' .repeat(50));
    
    // Buscar o usuário Carlos
    const carlosUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!carlosUser) {
      console.log('❌ Usuário Carlos não encontrado!');
      return;
    }
    
    // Buscar o veículo órfão
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        name: 'Carro Principal'
      },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });
    
    if (!vehicle) {
      console.log('❌ Veículo não encontrado!');
      return;
    }
    
    console.log('📋 VEÍCULO ENCONTRADO:');
    console.log(`   Nome: ${vehicle.name}`);
    console.log(`   Marca/Modelo: ${vehicle.brand} ${vehicle.model}`);
    console.log(`   Ano: ${vehicle.year}`);
    console.log(`   Placa: ${vehicle.licensePlate}`);
    console.log(`   Usuário atual: ${vehicle.user?.email || 'SEM USUÁRIO'}`);
    console.log('');
    
    // Confirmar se deve transferir
    console.log('🔄 TRANSFERINDO PARA:');
    console.log(`   Usuário: ${carlosUser.name} (${carlosUser.email})`);
    console.log(`   ID: ${carlosUser.id}`);
    console.log('');
    
    // Fazer a transferência
    const updatedVehicle = await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: { userId: carlosUser.id }
    });
    
    console.log('✅ VEÍCULO TRANSFERIDO COM SUCESSO!');
    console.log(`   ID do veículo: ${updatedVehicle.id}`);
    console.log(`   Novo usuário: ${carlosUser.email}`);
    
    // Verificar se há despesas de veículo também
    const vehicleExpenses = await prisma.vehicleExpense.findMany({
      where: { vehicleId: vehicle.id }
    });
    
    if (vehicleExpenses.length > 0) {
      console.log('');
      console.log('🔄 TRANSFERINDO DESPESAS DO VEÍCULO...');
      
      await prisma.vehicleExpense.updateMany({
        where: { vehicleId: vehicle.id },
        data: { userId: carlosUser.id }
      });
      
      console.log(`✅ ${vehicleExpenses.length} despesas transferidas!`);
    }
    
    // Verificar resultado final
    console.log('');
    console.log('📊 VERIFICAÇÃO FINAL:');
    const carlosVehicles = await prisma.vehicle.count({
      where: { userId: carlosUser.id }
    });
    console.log(`   Veículos do Carlos: ${carlosVehicles}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

transferVehicle();