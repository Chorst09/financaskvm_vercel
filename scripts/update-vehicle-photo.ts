import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function updateVehiclePhoto() {
  try {
    console.log('🚗 Atualizar Foto de Veículo\n');
    console.log('='.repeat(50));
    
    // 1. Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}\n`);
    
    // 2. Listar veículos
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        year: true,
        plate: true,
        photoUrl: true,
      },
      orderBy: { name: 'asc' }
    });
    
    if (vehicles.length === 0) {
      console.log('❌ Nenhum veículo encontrado!');
      return;
    }
    
    console.log('🚗 Veículos disponíveis:\n');
    vehicles.forEach((v, index) => {
      const hasPhoto = v.photoUrl ? '📸' : '⚪';
      console.log(`${index + 1}. ${hasPhoto} ${v.name} - ${v.brand} ${v.model} (${v.year})`);
      console.log(`   ID: ${v.id}`);
      console.log(`   Placa: ${v.plate || 'N/A'}`);
      console.log(`   Foto: ${v.photoUrl ? 'Sim' : 'Não'}`);
      console.log('');
    });
    
    console.log('='.repeat(50));
    console.log('\n💡 COMO USAR:\n');
    console.log('Para atualizar a foto de um veículo, edite este script e adicione:');
    console.log('');
    console.log('const vehicleId = "ID_DO_VEICULO";');
    console.log('const photoBase64 = "data:image/jpeg;base64,/9j/4AAQ...";');
    console.log('');
    console.log('Depois execute novamente: npx tsx SCRIPTS/update-vehicle-photo.ts');
    console.log('');
    console.log('='.repeat(50));
    
    // EXEMPLO DE USO (descomente e edite):
    /*
    const vehicleId = "cole_o_id_aqui";
    const photoBase64 = "data:image/jpeg;base64,cole_a_imagem_base64_aqui";
    
    console.log('\n📸 Atualizando foto...');
    
    const updated = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { photoUrl: photoBase64 }
    });
    
    console.log('✅ Foto atualizada com sucesso!');
    console.log(`   Veículo: ${updated.name}`);
    console.log(`   Tamanho da foto: ${(photoBase64.length / 1024).toFixed(2)} KB`);
    */
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateVehiclePhoto();
