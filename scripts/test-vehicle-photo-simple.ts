/**
 * Script para testar atualização de foto de veículo
 * 
 * Como usar:
 * npx tsx SCRIPTS/test-vehicle-photo-simple.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testVehiclePhotoUpdate() {
  try {
    console.log('🚗 Testando atualização de foto de veículo...\n');

    // 1. Buscar todos os veículos
    const vehicles = await prisma.vehicle.findMany({
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        photoUrl: true,
        logoKey: true,
      }
    });

    console.log(`📋 Encontrados ${vehicles.length} veículos:\n`);
    vehicles.forEach((v, i) => {
      console.log(`${i + 1}. ${v.name} (${v.brand} ${v.model})`);
      console.log(`   ID: ${v.id}`);
      console.log(`   PhotoUrl: ${v.photoUrl ? '✅ Presente' : '❌ Ausente'}`);
      console.log(`   LogoKey: ${v.logoKey || '❌ Nenhum'}\n`);
    });

    if (vehicles.length === 0) {
      console.log('❌ Nenhum veículo encontrado para testar.');
      return;
    }

    // 2. Pegar o primeiro veículo para teste
    const testVehicle = vehicles[0];
    console.log(`\n🎯 Testando com veículo: ${testVehicle.name}`);

    // 3. Atualizar com uma URL de teste
    const testPhotoUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwN2JmZiIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iIGZpbGw9IndoaXRlIj5URVNUPC90ZXh0Pjwvc3ZnPg==';

    console.log('\n📤 Atualizando com photoUrl de teste...');
    
    const updated = await prisma.vehicle.update({
      where: { id: testVehicle.id },
      data: {
        photoUrl: testPhotoUrl,
        logoKey: null, // Limpar logoKey quando tem foto
      }
    });

    console.log('✅ Veículo atualizado!');
    console.log(`   PhotoUrl: ${updated.photoUrl ? '✅ Salvo' : '❌ Não salvo'}`);
    console.log(`   LogoKey: ${updated.logoKey || '❌ Nenhum'}`);

    // 4. Verificar se foi salvo
    console.log('\n🔍 Verificando no banco...');
    
    const verified = await prisma.vehicle.findUnique({
      where: { id: testVehicle.id },
      select: {
        id: true,
        name: true,
        photoUrl: true,
        logoKey: true,
      }
    });

    if (verified?.photoUrl === testPhotoUrl) {
      console.log('✅ SUCESSO! A foto foi salva corretamente no banco.');
    } else {
      console.log('❌ ERRO! A foto não foi salva corretamente.');
      console.log('   Esperado:', testPhotoUrl.substring(0, 50) + '...');
      console.log('   Recebido:', verified?.photoUrl?.substring(0, 50) || 'null');
    }

    // 5. Testar com logoKey
    console.log('\n\n🎨 Testando com logoKey...');
    
    const updatedWithLogo = await prisma.vehicle.update({
      where: { id: testVehicle.id },
      data: {
        photoUrl: null, // Limpar foto quando tem logo
        logoKey: 'toyota',
      }
    });

    console.log('✅ Veículo atualizado com logo!');
    console.log(`   PhotoUrl: ${updatedWithLogo.photoUrl || '❌ Nenhum'}`);
    console.log(`   LogoKey: ${updatedWithLogo.logoKey ? '✅ Salvo' : '❌ Não salvo'}`);

    // 6. Verificar logoKey
    const verifiedLogo = await prisma.vehicle.findUnique({
      where: { id: testVehicle.id },
      select: {
        id: true,
        name: true,
        photoUrl: true,
        logoKey: true,
      }
    });

    if (verifiedLogo?.logoKey === 'toyota') {
      console.log('✅ SUCESSO! O logoKey foi salvo corretamente no banco.');
    } else {
      console.log('❌ ERRO! O logoKey não foi salvo corretamente.');
      console.log('   Esperado: toyota');
      console.log('   Recebido:', verifiedLogo?.logoKey || 'null');
    }

    console.log('\n✅ Teste concluído!');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testVehiclePhotoUpdate();
