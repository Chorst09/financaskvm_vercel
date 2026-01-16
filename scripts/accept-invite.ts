#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.js';

async function acceptInvite() {
  console.log('🎯 ACEITAR CONVITE DE FAMÍLIA\n');

  const token = process.argv[2];
  const userEmail = process.argv[3];

  if (!token || !userEmail) {
    console.log('❌ Uso: npx tsx scripts/accept-invite.ts <token> <seu-email>');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/accept-invite.ts abc123... esposa@gmail.com');
    process.exit(1);
  }

  // Buscar convite
  const invitation = await prisma.familyInvitation.findUnique({
    where: { token },
    include: {
      family: true,
      inviter: {
        select: { name: true, email: true }
      }
    }
  });

  if (!invitation) {
    console.log('❌ Convite não encontrado');
    process.exit(1);
  }

  console.log(`✅ Convite encontrado:`);
  console.log(`   Família: ${invitation.family.name}`);
  console.log(`   Convidado por: ${invitation.inviter.name}`);
  console.log(`   Papel: ${invitation.role}`);
  console.log(`   Status: ${invitation.status}\n`);

  // Verificar status
  if (invitation.status === 'accepted') {
    console.log('⚠️  Este convite já foi aceito');
    process.exit(0);
  }

  if (invitation.status === 'revoked') {
    console.log('❌ Este convite foi revogado');
    process.exit(1);
  }

  if (new Date() > invitation.expiresAt) {
    console.log('❌ Este convite expirou');
    process.exit(1);
  }

  // Buscar usuário
  const user = await prisma.user.findUnique({
    where: { email: userEmail.toLowerCase() }
  });

  if (!user) {
    console.log(`❌ Usuário ${userEmail} não encontrado`);
    console.log('   O usuário precisa criar uma conta primeiro');
    process.exit(1);
  }

  // Verificar se email corresponde
  if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
    console.log('❌ Este convite foi enviado para outro email');
    process.exit(1);
  }

  // Verificar se já é membro
  const existingMember = await prisma.familyMember.findUnique({
    where: {
      familyId_userId: {
        familyId: invitation.familyId,
        userId: user.id
      }
    }
  });

  if (existingMember) {
    console.log('⚠️  Você já é membro desta família');
    process.exit(0);
  }

  // Aceitar convite
  const [membership, updatedInvitation] = await prisma.$transaction([
    prisma.familyMember.create({
      data: {
        familyId: invitation.familyId,
        userId: user.id,
        role: invitation.role
      }
    }),
    prisma.familyInvitation.update({
      where: { id: invitation.id },
      data: {
        status: 'accepted',
        acceptedAt: new Date()
      }
    })
  ]);

  console.log('✅ Convite aceito com sucesso!\n');
  console.log('🎉 Você agora faz parte da família:', invitation.family.name);
  console.log('   Papel:', membership.role);
  console.log('');
  console.log('📊 Agora você pode:');
  console.log('   ✅ Ver todas as transações da família');
  console.log('   ✅ Ver todas as contas bancárias');
  console.log('   ✅ Ver todos os cartões de crédito');
  if (membership.role !== 'viewer') {
    console.log('   ✅ Criar e editar dados');
  }
  console.log('');

  await prisma.$disconnect();
}

acceptInvite().catch(console.error);
