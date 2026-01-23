/**
 * Script para remover imagens grandes de perfil do banco de dados
 * Isso resolve o erro 431 causado por imagens base64 muito grandes
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function removeLargeProfileImages() {
  console.log('🔍 Iniciando remoção de imagens grandes de perfil...\n');

  try {
    // Buscar todos os usuários com imagem
    const usersWithImages = await prisma.user.findMany({
      where: {
        image: {
          not: null,
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
      },
    });

    console.log(`📊 Encontrados ${usersWithImages.length} usuários com imagem\n`);

    let removedCount = 0;
    let keptCount = 0;

    for (const user of usersWithImages) {
      const imageSize = user.image?.length || 0;
      const imageSizeKB = (imageSize / 1024).toFixed(2);

      console.log(`\n👤 Usuário: ${user.email}`);
      console.log(`   Nome: ${user.name}`);
      console.log(`   Tamanho da imagem: ${imageSizeKB} KB (${imageSize} bytes)`);

      // Se a imagem for maior que 20KB, remover
      if (imageSize > 20 * 1024) {
        console.log(`   ❌ Imagem muito grande! Removendo...`);
        
        await prisma.user.update({
          where: { id: user.id },
          data: { image: null },
        });

        removedCount++;
        console.log(`   ✅ Imagem removida com sucesso`);
      } else if (user.image?.startsWith('data:image/')) {
        // Se for base64 mas pequena, ainda assim remover para evitar problemas
        console.log(`   ⚠️  Imagem em base64 (mesmo que pequena). Removendo por segurança...`);
        
        await prisma.user.update({
          where: { id: user.id },
          data: { image: null },
        });

        removedCount++;
        console.log(`   ✅ Imagem removida com sucesso`);
      } else {
        // Provavelmente é uma URL do Google ou outra URL externa (pequena)
        console.log(`   ✅ Imagem OK (URL externa, não base64)`);
        keptCount++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMO:');
    console.log('='.repeat(60));
    console.log(`Total de usuários verificados: ${usersWithImages.length}`);
    console.log(`Imagens removidas: ${removedCount}`);
    console.log(`Imagens mantidas: ${keptCount}`);
    console.log('='.repeat(60));

    console.log('\n✅ Script concluído com sucesso!');
    console.log('\n💡 PRÓXIMOS PASSOS:');
    console.log('1. Usuários devem fazer logout e login novamente');
    console.log('2. Limpar cookies antigos (acessar /clear-cookies.html)');
    console.log('3. Fazer novo upload de imagem de perfil (se desejado)');
    console.log('4. Usar imagens comprimidas (<20KB)');

  } catch (error) {
    console.error('\n❌ Erro ao remover imagens:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
removeLargeProfileImages()
  .then(() => {
    console.log('\n✅ Processo finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  });
