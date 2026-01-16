import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function restoreVehicles() {
  try {
    console.log('📦 Carregando backup...');
    const backupData = JSON.parse(fs.readFileSync('backup-complete.json', 'utf-8'));
    
    // Buscar o usuário atual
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

    // Restaurar veículos
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      console.log(`\n🚗 Restaurando ${backupData.vehicles.length} veículo(s)...`);
      
      for (const vehicle of backupData.vehicles) {
        const existingVehicle = await prisma.vehicle.findFirst({
          where: {
            userId: user.id,
            licensePlate: vehicle.licensePlate
          }
        });

        if (existingVehicle) {
          console.log(`⚠️  Veículo ${vehicle.name} já existe, atualizando...`);
          await prisma.vehicle.update({
            where: { id: existingVehicle.id },
            data: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate,
              plate: vehicle.licensePlate,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl,
              logoKey: vehicle.logoKey,
            }
          });
        } else {
          console.log(`✅ Criando veículo ${vehicle.name}...`);
          await prisma.vehicle.create({
            data: {
              userId: user.id,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate,
              plate: vehicle.licensePlate,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl,
              logoKey: vehicle.logoKey,
            }
          });
        }
      }
      console.log('✅ Veículos restaurados com sucesso!');
    }

    // Verificar resultado
    const vehicleCount = await prisma.vehicle.count({
      where: { userId: user.id }
    });
    console.log(`\n📊 Total de veículos no banco: ${vehicleCount}`);

    // Mostrar detalhes dos veículos
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id }
    });
    
    console.log('\n🚗 Veículos restaurados:');
    vehicles.forEach(v => {
      console.log(`  - ${v.name} (${v.brand} ${v.model} ${v.year}) - Placa: ${v.licensePlate}`);
    });

  } catch (error) {
    console.error('❌ Erro ao restaurar veículos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreVehicles();
