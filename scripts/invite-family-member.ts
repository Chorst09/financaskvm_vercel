#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.js';
import { randomBytes } from 'crypto';

async function inviteMember() {
  console.log('🎯 CONVIDAR MEMBRO PARA FAMÍLIA\n');

  // Pedir dados
  const ownerEmail = process.argv[2];
  const inviteEmail = process.argv[3];
  const role = process.argv[4] || 'member';

  if (!ownerEmail || !inviteEmail) {
    console.log('❌ Uso: npx tsx scripts/invite-family-member.ts <seu-email> <email-convidado> [role]');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/invite-family-member.ts chorstconsult@gmail.com esposa@gmail.com member');
    console.log('');
    console.log('Roles disponíveis: owner, admin, member, viewer');
    process.exit(1);
  }

  // Buscar usuário owner
  const owner = await prisma.user.findUnique({
    where: { email: ownerEmail }
  });

  if (!owner) {
    console.log(`❌ Usuário ${ownerEmail} não encontrado`);
    process.exit(1);
  }

  // Buscar família do owner
  const membership = await prisma.familyMember.findFirst({
    where: { userId: owner.id },
    include: { family: true }
  });

  if (!membership) {
    console.log(`❌ ${ownerEmail} não pertence a nenhuma família`);
    process.exit(1);
  }

  console.log(`✅ Proprietário: ${owner.name} (${owner.email})`);
  console.log(`✅ Família: ${membership.family.name}`);
  console.log(`✅ Convidando: ${inviteEmail}`);
  console.log(`✅ Papel: ${role}\n`);

  // Verificar se já existe convite
  const existingInvite = await prisma.familyInvitation.findFirst({
    where: {
      familyId: membership.familyId,
      email: inviteEmail.toLowerCase(),
      status: 'pending'
    }
  });

  if (existingInvite) {
    console.log('⚠️  Já existe um convite pendente para este email');
    console.log(`   Token: ${existingInvite.token}`);
    console.log(`   Link: http://localhost:3003/families/accept-invite/${existingInvite.token}`);
    process.exit(0);
  }

  // Verificar se já é membro
  const invitedUser = await prisma.user.findUnique({
    where: { email: inviteEmail.toLowerCase() }
  });

  if (invitedUser) {
    const existingMember = await prisma.familyMember.findUnique({
      where: {
        familyId_userId: {
          familyId: membership.familyId,
          userId: invitedUser.id
        }
      }
    });

    if (existingMember) {
      console.log('⚠️  Este usuário já é membro da família');
      process.exit(0);
    }
  }

  // Gerar token
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 48);

  // Criar convite
  const invitation = await prisma.familyInvitation.create({
    data: {
      familyId: membership.familyId,
      invitedBy: owner.id,
      email: inviteEmail.toLowerCase(),
      token,
      role,
      status: 'pending',
      expiresAt
    }
  });

  console.log('✅ Convite criado com sucesso!\n');
  console.log('📧 Informações do convite:');
  console.log(`   Token: ${invitation.token}`);
  console.log(`   Expira em: ${invitation.expiresAt}`);
  console.log('');
  console.log('🔗 Link para aceitar:');
  console.log(`   http://localhost:3003/families/accept-invite/${invitation.token}`);
  console.log('');
  console.log('📋 Próximos passos:');
  console.log('   1. Envie o link acima para o convidado');
  console.log('   2. O convidado deve fazer login (ou criar conta)');
  console.log('   3. Após aceitar, ambos verão os mesmos dados!');
  console.log('');

  await prisma.$disconnect();
}

inviteMember().catch(console.error);
