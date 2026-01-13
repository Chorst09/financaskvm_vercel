// Script para encontrar todos os veículos no sistema
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function findAllVehicles() {
  try {
    console.log('🔍 PROCURANDO TODOS OS VEÍCULOS NO SISTEMA...');
    console.log('=' .repeat(50));
    
    // Buscar TODOS os veículos no sistema
    const allVehicles = await prisma.vehicle.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`📊 Total de veículos no sistema: ${allVehicles.length}`);
    console.log('');
    
    if (allVehicles.length === 0) {
      console.log('❌ Nenhum veículo encontrado no sistema!');
      return;
    }
    
    // Agrupar por usuário
    const vehiclesByUser = {};
    
    allVehicles.forEach(vehicle => {
      const userKey = vehicle.userId || 'SEM_USUARIO';
      if (!vehiclesByUser[userKey]) {
        vehiclesByUser[userKey] = [];
      }
      vehiclesByUser[userKey].push(vehicle);
    });
    
    // Mostrar veículos por usuário
    Object.entries(vehiclesByUser).forEach(([userId, vehicles]) => {
      if (userId === 'SEM_USUARIO') {
        console.log('⚠️ VEÍCULOS ÓRFÃOS (sem usuário):');
      } else {
        const user = vehicles[0].user;
        console.log(`👤 Usuário: ${user?.name || 'Desconhecido'} (${user?.email || 'sem email'})`);
        console.log(`   ID: ${userId}`);
      }
      
      vehicles.forEach((vehicle, index) => {
        console.log(`   ${index + 1}. ${vehicle.name}`);
        console.log(`      Marca/Modelo: ${vehicle.brand} ${vehicle.model}`);
        console.log(`      Ano: ${vehicle.year}`);
        console.log(`      Placa: ${vehicle.licensePlate}`);
        console.log(`      Criado em: ${new Date(vehicle.createdAt).toLocaleString()}`);
        console.log(`      ID do veículo: ${vehicle.id}`);
        console.log('');
      });
      console.log('');
    });
    
    // Verificar se há veículos que deveriam pertencer ao Carlos
    const carlosUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (carlosUser) {
      console.log('🔍 VERIFICANDO VEÍCULOS QUE PODEM PERTENCER AO CARLOS...');
      
      // Procurar veículos criados recentemente que podem ter perdido a referência
      const recentVehicles = await prisma.vehicle.findMany({
        where: {
          createdAt: {
            gte: new Date('2026-01-01') // Veículos criados este ano
          }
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
      
      console.log(`📅 Veículos criados em 2026: ${recentVehicles.length}`);
      recentVehicles.forEach((vehicle, index) => {
        console.log(`   ${index + 1}. ${vehicle.name} - Usuário: ${vehicle.user?.email || 'SEM USUÁRIO'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

findAllVehicles();