#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.ts';

async function acceptInvite() {
  const token = '7dc7831b3632a7d8d16ad3150cc3e5f9c44515e3657ae7e63adfd7952e52bb6d';
  const userEmail = 'carloshjlg@gmail.com';
  
  console.log('🔄 Aceitando convite manualmente...\n');
  
  // Buscar convite
  const invitation = await prisma.familyInvitation.findUnique({
    where: { token },
    include: { family: true }
  });
  
  if (!invitation) {
    console.log('❌ Convite não encontrado');
    return;
  }
  
  if (invitation.status !== 'pending') {
    console.log('❌ Convite não está pendente (status:', invitation.status + ')');
    return;
  }
  
  // Buscar usuário
  const user = await prisma.user.findUnique({
    where: { email: userEmail }
  });
  
  if (!user) {
    console.log('❌ Usuário não encontrado');
    return;
  }
  
  // Verificar se já é membro
  const existingMember = await prisma.familyMember.findFirst({
    where: {
      familyId: invitation.familyId,
      userId: user.id
    }
  });
  
  if (existingMember) {
    console.log('⚠️ Usuário já é membro da família');
    return;
  }
  
  // Adicionar à família
  await prisma.familyMember.create({
    data: {
      familyId: invitation.familyId,
      userId: user.id,
      role: invitation.role,
      joinedAt: new Date()
    }
  });
  
  // Marcar convite como aceito
  await prisma.familyInvitation.update({
    where: { id: invitation.id },
    data: {
      status: 'accepted',
      acceptedAt: new Date(),
      granteeId: user.id
    }
  });
  
  console.log('✅ Convite aceito com sucesso!');
  console.log(`   Usuário: ${user.name} (${user.email})`);
  console.log(`   Família: ${invitation.family.name}`);
  console.log(`   Papel: ${invitation.role}`);
}

acceptInvite()
  .then(() => {
    console.log('\n✅ Concluído');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
