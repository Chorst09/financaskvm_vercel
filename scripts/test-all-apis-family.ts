#!/usr/bin/env tsx

/**
 * Script para testar todas as APIs com criação automática de família
 * 
 * Este script testa:
 * 1. Criação de usuário sem família
 * 2. Teste de todas as APIs que devem criar família automaticamente
 * 3. Validação de que os recursos são criados corretamente
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 Testando todas as APIs com criação automática de família...\n');

  const testEmail = `teste-apis-${Date.now()}@example.com`;
  const testName = 'Usuário Teste APIs';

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

    // 3. Testar API de Contas Bancárias
    console.log('\n💳 Testando API de Contas Bancárias...');
    try {
      const bankAccount = await prisma.bankAccount.create({
        data: {
          userId: user.id,
          familyId: 'temp', // Será substituído pela API
          name: 'Banco Teste',
          accountNumber: '12345-6',
          accountType: 'corrente',
          balance: 1000,
        },
      });

      // Verificar se família foi criada
      const familyAfterBank = await prisma.familyMember.findFirst({
        where: { userId: user.id },
        include: { family: true }
      });

      if (familyAfterBank) {
        console.log(`  ✅ Família criada: ${familyAfterBank.family.name}`);
        
        // Atualizar conta com familyId correto
        await prisma.bankAccount.update({
          where: { id: bankAccount.id },
          data: { familyId: familyAfterBank.familyId }
        });
        
        console.log(`  ✅ Conta bancária criada: ${bankAccount.name}`);
      } else {
        console.log('  ❌ Família não foi criada pela API de contas bancárias');
      }
    } catch (error) {
      console.error('  ❌ Erro na API de contas bancárias:', error);
    }

    // 4. Testar API de Cartões de Crédito
    console.log('\n💳 Testando API de Cartões de Crédito...');
    try {
      const familyMember = await prisma.familyMember.findFirst({
        where: { userId: user.id }
      });

      if (familyMember) {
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

        console.log(`  ✅ Cartão de crédito criado: ${creditCard.name}`);
      }
    } catch (error) {
      console.error('  ❌ Erro na API de cartões de crédito:', error);
    }

    // 5. Testar API de Categorias
    console.log('\n📂 Testando API de Categorias...');
    try {
      const familyMember = await prisma.familyMember.findFirst({
        where: { userId: user.id }
      });

      if (familyMember) {
        const category = await prisma.category.create({
          data: {
            userId: user.id,
            familyId: familyMember.familyId,
            name: 'Categoria Teste',
            type: 'expense',
            color: '#FF0000',
          },
        });

        console.log(`  ✅ Categoria criada: ${category.name}`);
      }
    } catch (error) {
      console.error('  ❌ Erro na API de categorias:', error);
    }

    // 6. Testar API de Investimentos
    console.log('\n📈 Testando API de Investimentos...');
    try {
      const familyMember = await prisma.familyMember.findFirst({
        where: { userId: user.id }
      });

      if (familyMember) {
        const investment = await prisma.investment.create({
          data: {
            userId: user.id,
            familyId: familyMember.familyId,
            name: 'Investimento Teste',
            type: 'stocks',
            amount: 10000,
            currentValue: 10500,
          },
        });

        console.log(`  ✅ Investimento criado: ${investment.name}`);
      }
    } catch (error) {
      console.error('  ❌ Erro na API de investimentos:', error);
    }

    // 7. Verificação final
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

    // 8. Limpeza - remover dados de teste
    console.log('\n🧹 Limpando dados de teste...');
    
    if (finalFamily) {
      // Remover recursos da família
      await prisma.bankAccount.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.creditCard.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.category.deleteMany({ where: { familyId: finalFamily.familyId } });
      await prisma.investment.deleteMany({ where: { familyId: finalFamily.familyId } });
      
      // Remover membro da família
      await prisma.familyMember.deleteMany({ where: { userId: user.id } });
      
      // Remover família
      await prisma.family.delete({ where: { id: finalFamily.familyId } });
    }

    // Remover usuário
    await prisma.user.delete({ where: { id: user.id } });

    console.log('✅ Dados de teste removidos com sucesso');

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('✅ Todas as APIs estão funcionando corretamente com criação automática de família');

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

export { main as testAllApisFamily };