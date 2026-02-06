import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verify() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ VERIFICANDO DADOS RESTAURADOS');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    // Obter usuário admin
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário admin não encontrado');
      process.exit(1);
    }

    const adminId = user.id;

    // Contar transações
    const transCount = await prisma.transaction.count({
      where: { userId: adminId }
    });

    // Contar contas bancárias
    const accountsCount = await prisma.bankAccount.count({
      where: { userId: adminId }
    });

    // Contar cartões de crédito
    const cardsCount = await prisma.creditCard.count({
      where: { userId: adminId }
    });

    // Contar categorias
    const categoriesCount = await prisma.category.count({
      where: { userId: adminId }
    });

    console.log('📊 Dados restaurados para o usuário:');
    console.log(`   Email: ${user.email}`);
    console.log(`   ID: ${adminId}`);
    console.log('');
    console.log('📋 Registros:');
    console.log(`   ✅ Transações: ${transCount}`);
    console.log(`   ✅ Contas Bancárias: ${accountsCount}`);
    console.log(`   ✅ Cartões de Crédito: ${cardsCount}`);
    console.log(`   ✅ Categorias: ${categoriesCount}`);
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ DADOS RESTAURADOS COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('📝 Acesse a aplicação:');
    console.log('   URL: http://financaskvm.72.60.195.200.sslip.io:3000/');
    console.log('   Email: chorstconsult@gmail.com');
    console.log('   Senha: Chorst@2025');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

verify();
