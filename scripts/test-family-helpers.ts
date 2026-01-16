#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.js';
import { 
  getUserFamilyId, 
  getUserFamilies, 
  checkFamilyAccess,
  getEffectiveFamilyId 
} from '../src/lib/family-helper.js';

async function testHelpers() {
  console.log('🧪 TESTE DE HELPERS - Sistema de Famílias\n');

  // Pegar um usuário de teste
  const testUser = await prisma.user.findFirst({
    where: {
      email: 'chorstconsult@gmail.com'
    }
  });

  if (!testUser) {
    console.log('❌ Usuário de teste não encontrado');
    return;
  }

  console.log(`✅ Usuário de teste: ${testUser.name} (${testUser.email})\n`);

  // Teste 1: getUserFamilyId
  console.log('🧪 TESTE 1: getUserFamilyId\n');
  try {
    const familyId = await getUserFamilyId(testUser.id);
    console.log(`✅ familyId obtido: ${familyId}`);
  } catch (error) {
    console.log(`❌ Erro: ${error}`);
  }
  console.log('');

  // Teste 2: getUserFamilies
  console.log('🧪 TESTE 2: getUserFamilies\n');
  try {
    const families = await getUserFamilies(testUser.id);
    console.log(`✅ Total de famílias: ${families.length}`);
    families.forEach(f => {
      console.log(`   - ${f.family.name} (${f.role})`);
      console.log(`     Membros: ${f.family.members.length}`);
    });
  } catch (error) {
    console.log(`❌ Erro: ${error}`);
  }
  console.log('');

  // Teste 3: checkFamilyAccess
  console.log('🧪 TESTE 3: checkFamilyAccess\n');
  try {
    const familyId = await getUserFamilyId(testUser.id);
    if (familyId) {
      const access = await checkFamilyAccess(testUser.id, familyId);
      console.log(`✅ Acesso verificado:`);
      console.log(`   Permitido: ${access.allowed}`);
      console.log(`   Papel: ${access.role}`);
      console.log(`   Pode visualizar: ${access.canView}`);
      console.log(`   Pode editar: ${access.canEdit}`);
      console.log(`   Pode gerenciar: ${access.canManage}`);
      console.log(`   Pode convidar: ${access.canInvite}`);
    }
  } catch (error) {
    console.log(`❌ Erro: ${error}`);
  }
  console.log('');

  // Teste 4: getEffectiveFamilyId
  console.log('🧪 TESTE 4: getEffectiveFamilyId\n');
  try {
    const { familyId, access } = await getEffectiveFamilyId(testUser.id);
    console.log(`✅ familyId efetivo: ${familyId}`);
    console.log(`   Papel: ${access.role}`);
    console.log(`   Permissões: ${access.canView ? '👁️ ' : ''}${access.canEdit ? '✏️ ' : ''}${access.canManage ? '⚙️ ' : ''}`);
  } catch (error) {
    console.log(`❌ Erro: ${error}`);
  }
  console.log('');

  // Teste 5: Verificar isolamento (tentar acessar família de outro usuário)
  console.log('🧪 TESTE 5: Verificar Isolamento de Dados\n');
  try {
    const otherUser = await prisma.user.findFirst({
      where: {
        email: { not: testUser.email }
      }
    });

    if (otherUser) {
      const otherFamilyId = await getUserFamilyId(otherUser.id);
      if (otherFamilyId) {
        const access = await checkFamilyAccess(testUser.id, otherFamilyId);
        console.log(`✅ Tentativa de acessar família de outro usuário:`);
        console.log(`   Permitido: ${access.allowed} ${!access.allowed ? '(Correto! ✅)' : '(ERRO! ❌)'}`);
      }
    }
  } catch (error) {
    console.log(`❌ Erro: ${error}`);
  }
  console.log('');

  console.log('✅ TODOS OS TESTES DE HELPERS CONCLUÍDOS!\n');
  
  await prisma.$disconnect();
}

testHelpers().catch(console.error);
