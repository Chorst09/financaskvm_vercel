/**
 * Script para corrigir o problema de familyId em vehicles
 * Cria uma família padrão para cada usuário que não tem
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixVehicleFamilyId() {
  console.log('🔧 Iniciando correção de familyId em vehicles...\n');

  try {
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    console.log(`📊 Encontrados ${users.length} usuários\n`);

    for (const user of users) {
      console.log(`\n👤 Processando usuário: ${user.email}`);
      
      // Verificar se o usuário já tem uma família
      const existingFamily = await prisma.$queryRaw<any[]>`
        SELECT id FROM "public"."families" WHERE id = ${user.id}
      `;

      if (existingFamily.length > 0) {
        console.log(`   ✅ Família já existe: ${existingFamily[0].id}`);
        continue;
      }

      // Criar família padrão para o usuário
      console.log(`   📝 Criando família padrão...`);
      
      await prisma.$executeRaw`
        INSERT INTO "public"."families" (id, name, description, "createdAt", "updatedAt")
        VALUES (
          ${user.id},
          ${user.name || user.email},
          ${'Família padrão criada automaticamente'},
          NOW(),
          NOW()
        )
        ON CONFLICT (id) DO NOTHING
      `;

      console.log(`   ✅ Família criada com sucesso`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Correção concluída com sucesso!');
    console.log('='.repeat(60));
    console.log('\n💡 Agora você pode criar veículos normalmente.');

  } catch (error) {
    console.error('\n❌ Erro ao corrigir familyId:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
fixVehicleFamilyId()
  .then(() => {
    console.log('\n✅ Processo finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  });
