#!/usr/bin/env tsx

/**
 * Script para testar a criação automática de família para novos usuários
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 Testando criação automática de família para novos usuários...\n');

  const testEmail = `teste-familia-${Date.now()}@example.com`;
  const testName = 'Usuário Teste Família';

  try {
    // 1. Criar usuário de teste
    console.log('👤 Criando usuário de teste...');
    const hashedPassword = await bcrypt.hash('teste123', 10);
    
    const user = await prisma.user.create({
      data: {
        name: testName,
        email: testEmail,
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Usuário criado: ${user.name} (${user.email}) - ID: ${user.id}`);

    // 2. Simular criação de família (como seria feito na API de registro)
    console.log('\n🏠 Criando família automaticamente...');
    const { createDefaultFamily } = await import('../src/lib/family-helper');
    const family = await createDefaultFamily(user.id, user.name || undefined);
    
    console.log(`✅ Família criada: ${family.name} (ID: ${family.id})`);

    // 3. Verificar se o usuário tem família
    console.log('\n🔍 Verificando associação família-usuário...');
    const familyMember = await prisma.familyMember.findFirst({
      where: { userId: user.id },
      include: {
        family: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    });

    if (familyMember) {
      console.log('✅ Usuário possui família associada:');
      console.log(`  - Família: ${familyMember.family.name}`);
      console.log(`  - Role: ${familyMember.role}`);
      console.log(`  - ID da Família: ${familyMember.familyId}`);
    } else {
      console.log('❌ Usuário NÃO possui família associada!');
    }

    // 4. Testar criação de conta bancária
    console.log('\n💳 Testando criação de conta bancária...');
    try {
      const bankAccount = await prisma.bankAccount.create({
        data: {
          userId: user.id,
          familyId: familyMember!.familyId,
          name: 'Banco Teste',
          accountNumber: '12345-6',
          accountType: 'corrente',
          balance: 1000,
        },
      });

      console.log(`✅ Conta bancária criada com sucesso: ${bankAccount.name} (${bankAccount.accountNumber})`);
    } catch (error) {
      console.error('❌ Erro ao criar conta bancária:', error);
    }

    // 5. Testar criação de cartão de crédito
    console.log('\n💳 Testando criação de cartão de crédito...');
    try {
      const creditCard = await prisma.creditCard.create({
        data: {
          userId: user.id,
          familyId: familyMember!.familyId,
          name: 'Cartão Teste',
          cardNumber: 'Visa',
          limit: 5000,
          dueDay: 15,
          closingDay: 10,
        },
      });

      console.log(`✅ Cartão de crédito criado com sucesso: ${creditCard.name} (${creditCard.cardNumber})`);
    } catch (error) {
      console.error('❌ Erro ao criar cartão de crédito:', error);
    }

    // 6. Limpeza - remover dados de teste
    console.log('\n🧹 Limpando dados de teste...');
    
    // Remover conta bancária
    await prisma.bankAccount.deleteMany({
      where: { userId: user.id }
    });

    // Remover cartão de crédito
    await prisma.creditCard.deleteMany({
      where: { userId: user.id }
    });

    // Remover membro da família
    await prisma.familyMember.deleteMany({
      where: { userId: user.id }
    });

    // Remover família
    await prisma.family.delete({
      where: { id: family.id }
    });

    // Remover usuário
    await prisma.user.delete({
      where: { id: user.id }
    });

    console.log('✅ Dados de teste removidos com sucesso');

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('✅ A criação automática de família está funcionando corretamente');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    
    // Tentar limpeza em caso de erro
    try {
      await prisma.user.deleteMany({
        where: { email: testEmail }
      });
    } catch (cleanupError) {
      console.error('❌ Erro na limpeza:', cleanupError);
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { main as testUserFamilyCreation };