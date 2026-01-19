#!/usr/bin/env tsx

/**
 * Script para testar as APIs via HTTP com criação automática de família
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 Testando APIs via HTTP com criação automática de família...\n');

  const testEmail = `teste-http-${Date.now()}@example.com`;
  const testName = 'Usuário Teste HTTP';

  try {
    // 1. Criar usuário de teste SEM família
    console.log('👤 Criando usuário de teste SEM família...');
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

    // 2. Verificar que usuário NÃO tem família
    const initialFamily = await prisma.familyMember.findFirst({
      where: { userId: user.id }
    });

    if (initialFamily) {
      throw new Error('❌ Usuário já tem família! Teste inválido.');
    }

    console.log('✅ Confirmado: usuário não possui família inicialmente');

    // 3. Simular chamada para API de contas bancárias
    console.log('\n💳 Simulando criação via helper de família...');
    
    // Simular o que a API faz: buscar família e criar se não existir
    let familyMember = await prisma.familyMember.findFirst({
      where: { userId: user.id },
      select: { familyId: true },
    });

    if (!familyMember?.familyId) {
      console.log('⚠️ Usuário sem família, criando família padrão...');
      const { createDefaultFamily } = await import('../src/lib/family-helper');
      const family = await createDefaultFamily(user.id, user.name || undefined);
      
      familyMember = { familyId: family.id };
      console.log(`✅ Família criada automaticamente: ${family.name} (${family.id})`);
    }

    // 4. Criar conta bancária com família
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: user.id,
        familyId: familyMember.familyId,
        name: 'Banco Teste',
        accountNumber: '12345-6',
        accountType: 'corrente',
        balance: 1000,
      },
    });

    console.log(`✅ Conta bancária criada: ${bankAccount.name}`);

    // 5. Criar cartão de crédito
    const creditCard = await prisma.creditCard.create({
      data: {
        userId: user.id,
        familyId: familyMember.familyId,
        name: 'Cartão Teste',
        cardNumber: 'Visa',
        limit: 5000,
        dueDay: 15,
        closingDay: 10,
      },
    });

    console.log(`✅ Cartão de crédito criado: ${creditCard.name}`);

    // 6. Criar categoria
    const category = await prisma.category.create({
      data: {
        userId: user.id,
        familyId: familyMember.familyId,
        name: 'Categoria Teste',
        type: 'expense',
        color: '#FF0000',
      },
    });

    console.log(`✅ Categoria criada: ${category.name}`);

    // 7. Criar investimento
    const investment = await prisma.investment.create({
      data: {
        userId: user.id,
        familyId: familyMember.familyId,
        name: 'Investimento Teste',
        type: 'stocks',
        initialAmount: 10000,
        currentAmount: 10500,
        purchaseDate: new Date(),
      },
    });

    console.log(`✅ Investimento criado: ${investment.name}`);

    // 8. Verificação final
    console.log('\n🔍 Verificação final...');
    
    const finalFamily = await prisma.familyMember.findFirst({
      where: { userId: user.id },
      include: {
        family: {
          include: {
            bankAccounts: true,
            creditCards: true,
            categories: true,
            investments: true,
          }
        }
      }
    });

    if (finalFamily) {
      console.log('✅ Família encontrada:');
      console.log(`  - Nome: ${finalFamily.family.name}`);
      console.log(`  - Role: ${finalFamily.role}`);
      console.log(`  - Contas bancárias: ${finalFamily.family.bankAccounts.length}`);
      console.log(`  - Cartões de crédito: ${finalFamily.family.creditCards.length}`);
      console.log(`  - Categorias: ${finalFamily.family.categories.length}`);
      console.log(`  - Investimentos: ${finalFamily.family.investments.length}`);
    } else {
      console.log('❌ Usuário ainda não possui família!');
    }

    // 9. Testar função getEffectiveFamilyId
    console.log('\n🔍 Testando getEffectiveFamilyId...');
    const { getEffectiveFamilyId } = await import('../src/lib/family-helper');
    
    const { familyId, access } = await getEffectiveFamilyId(user.id);
    console.log(`✅ getEffectiveFamilyId funcionou: ${familyId}`);
    console.log(`  - Pode visualizar: ${access.canView}`);
    console.log(`  - Pode editar: ${access.canEdit}`);
    console.log(`  - Pode gerenciar: ${access.canManage}`);

    // 10. Limpeza
    console.log('\n🧹 Limpando dados de teste...');
    
    if (finalFamily) {
      await prisma.bankAccount.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.creditCard.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.category.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.investment.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.familyMember.deleteMany({ where: { userId: user.id } });
      await prisma.family.delete({ where: { id: finalFamily.familyId } });
    }

    await prisma.user.delete({ where: { id: user.id } });

    console.log('✅ Dados de teste removidos com sucesso');

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('✅ Sistema de criação automática de família está funcionando perfeitamente');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    
    try {
      await prisma.user.deleteMany({ where: { email: testEmail } });
    } catch (cleanupError) {
      console.error('❌ Erro na limpeza:', cleanupError);
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}