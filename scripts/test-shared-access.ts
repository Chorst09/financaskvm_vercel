#!/usr/bin/env tsx

/**
 * Script para testar o sistema de compartilhamento de acesso
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🧪 Testando sistema de compartilhamento de acesso...\n');

  const ownerEmail = `owner-${Date.now()}@example.com`;
  const granteeEmail = `grantee-${Date.now()}@example.com`;

  try {
    // 1. Criar usuário proprietário
    console.log('👤 Criando usuário proprietário...');
    const hashedPassword = await bcrypt.hash('teste123', 10);
    
    const owner = await prisma.user.create({
      data: {
        name: 'Proprietário Teste',
        email: ownerEmail,
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Proprietário criado: ${owner.name} (${owner.email}) - ID: ${owner.id}`);

    // 2. Criar família para o proprietário
    const { createDefaultFamily } = await import('../src/lib/family-helper');
    const ownerFamily = await createDefaultFamily(owner.id, owner.name || undefined);
    console.log(`✅ Família do proprietário criada: ${ownerFamily.name} (${ownerFamily.id})`);

    // 3. Criar dados do proprietário
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: owner.id,
        familyId: ownerFamily.id,
        name: 'Banco do Proprietário',
        accountNumber: '12345-0',
        accountType: 'corrente',
        balance: 5000,
      },
    });

    const transaction = await prisma.transaction.create({
      data: {
        userId: owner.id,
        familyId: ownerFamily.id,
        description: 'Transação do Proprietário',
        amount: 1000,
        type: 'income',
        date: new Date(),
        status: 'completed',
      },
    });

    console.log(`✅ Dados do proprietário criados: 1 conta, 1 transação`);

    // 4. Criar usuário que receberá acesso
    const grantee = await prisma.user.create({
      data: {
        name: 'Usuário Convidado',
        email: granteeEmail,
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Usuário convidado criado: ${grantee.name} (${grantee.email}) - ID: ${grantee.id}`);

    // 5. Criar família para o convidado
    const granteeFamily = await createDefaultFamily(grantee.id, grantee.name || undefined);
    console.log(`✅ Família do convidado criada: ${granteeFamily.name} (${granteeFamily.id})`);

    // 6. Criar dados do convidado
    const granteeBankAccount = await prisma.bankAccount.create({
      data: {
        userId: grantee.id,
        familyId: granteeFamily.id,
        name: 'Banco do Convidado',
        accountNumber: '67890-0',
        accountType: 'corrente',
        balance: 2000,
      },
    });

    console.log(`✅ Dados do convidado criados: 1 conta`);

    // 7. Criar acesso compartilhado
    const sharedAccess = await prisma.sharedAccess.create({
      data: {
        ownerId: owner.id,
        granteeId: grantee.id,
        role: 'viewer',
        status: 'active',
      },
    });

    console.log(`✅ Acesso compartilhado criado: ${sharedAccess.id} (role: ${sharedAccess.role})`);

    // 8. Testar função de acesso compartilhado
    console.log('\n🔍 Testando funções de acesso...');
    
    const { getEffectiveFamilyIdWithSharedAccess } = await import('../src/lib/shared-access-helper');

    // Teste 1: Convidado acessando próprios dados
    console.log('\n📋 Teste 1: Convidado acessando próprios dados');
    const ownDataResult = await getEffectiveFamilyIdWithSharedAccess(grantee.id);
    console.log(`  - FamilyId: ${ownDataResult.familyId}`);
    console.log(`  - É próprio: ${ownDataResult.access.isOwnData}`);
    console.log(`  - Pode editar: ${ownDataResult.access.canEdit}`);
    console.log(`  - É compartilhado: ${ownDataResult.isSharedAccess}`);

    // Teste 2: Convidado acessando dados do proprietário
    console.log('\n📋 Teste 2: Convidado acessando dados do proprietário');
    const sharedDataResult = await getEffectiveFamilyIdWithSharedAccess(grantee.id, owner.id);
    console.log(`  - FamilyId: ${sharedDataResult.familyId}`);
    console.log(`  - É próprio: ${sharedDataResult.access.isOwnData}`);
    console.log(`  - Pode editar: ${sharedDataResult.access.canEdit}`);
    console.log(`  - É compartilhado: ${sharedDataResult.isSharedAccess}`);
    console.log(`  - Role: ${sharedDataResult.access.role}`);

    // 9. Verificar se os familyIds são diferentes
    console.log('\n🔍 Verificação de famílias:');
    console.log(`  - Família do proprietário: ${ownerFamily.id}`);
    console.log(`  - Família do convidado: ${granteeFamily.id}`);
    console.log(`  - FamilyId quando acessa próprios dados: ${ownDataResult.familyId}`);
    console.log(`  - FamilyId quando acessa dados compartilhados: ${sharedDataResult.familyId}`);

    const isCorrect = 
      ownDataResult.familyId === granteeFamily.id && 
      sharedDataResult.familyId === ownerFamily.id;

    if (isCorrect) {
      console.log('✅ Sistema de compartilhamento funcionando corretamente!');
    } else {
      console.log('❌ Sistema de compartilhamento com problemas!');
    }

    // 10. Testar busca de dados
    console.log('\n🔍 Testando busca de dados...');
    
    // Buscar contas da própria família
    const ownAccounts = await prisma.bankAccount.findMany({
      where: { familyId: ownDataResult.familyId }
    });
    console.log(`  - Contas próprias encontradas: ${ownAccounts.length}`);
    console.log(`    ${ownAccounts.map(acc => acc.name).join(', ')}`);

    // Buscar contas da família compartilhada
    const sharedAccounts = await prisma.bankAccount.findMany({
      where: { familyId: sharedDataResult.familyId }
    });
    console.log(`  - Contas compartilhadas encontradas: ${sharedAccounts.length}`);
    console.log(`    ${sharedAccounts.map(acc => acc.name).join(', ')}`);

    // 11. Limpeza
    console.log('\n🧹 Limpando dados de teste...');
    
    await prisma.transaction.deleteMany({ where: { familyId: ownerFamily.id } });
    await prisma.bankAccount.deleteMany({ where: { familyId: ownerFamily.id } });
    await prisma.bankAccount.deleteMany({ where: { familyId: granteeFamily.id } });
    await prisma.sharedAccess.deleteMany({ where: { id: sharedAccess.id } });
    await prisma.familyMember.deleteMany({ where: { userId: owner.id } });
    await prisma.familyMember.deleteMany({ where: { userId: grantee.id } });
    await prisma.family.delete({ where: { id: ownerFamily.id } });
    await prisma.family.delete({ where: { id: granteeFamily.id } });
    await prisma.user.delete({ where: { id: owner.id } });
    await prisma.user.delete({ where: { id: grantee.id } });

    console.log('✅ Dados de teste removidos com sucesso');

    console.log('\n🎉 Teste concluído!');
    if (isCorrect) {
      console.log('✅ Sistema de compartilhamento está funcionando corretamente');
    } else {
      console.log('❌ Sistema de compartilhamento precisa de correções');
    }

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    
    try {
      await prisma.user.deleteMany({ where: { email: { in: [ownerEmail, granteeEmail] } } });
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