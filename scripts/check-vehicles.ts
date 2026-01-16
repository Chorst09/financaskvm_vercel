import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkVehicles() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    });
    
    console.log(`\n🚗 Total de veículos: ${vehicles.length}\n`);
    
    vehicles.forEach(v => {
      console.log(`📋 Veículo: ${v.name}`);
      console.log(`   Marca/Modelo: ${v.brand} ${v.model}`);
      console.log(`   Ano: ${v.year}`);
      console.log(`   Placa: ${v.licensePlate}`);
      console.log(`   Usuário: ${v.user.email}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkVehicles();
