#!/usr/bin/env ts-node

/**
 * Script para verificar convites de família
 * 
 * Uso:
 *   npm run ts-node scripts/check-invites.ts
 */

import { prisma } from '../src/lib/prisma.ts';

async function checkInvites() {
  console.log('🔍 Verificando convites de família...\n');

  const invites = await prisma.familyInvitation.findMany({
    include: {
      family: true,
      inviter: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 10,
  });

  if (invites.length === 0) {
    console.log('❌ Nenhum convite encontrado');
    console.log('');
    console.log('Isso significa que:');
    console.log('1. Nenhum convite foi enviado ainda, OU');
    console.log('2. Todos os convites foram aceitos/expirados');
    return;
  }

  console.log(`✅ ${invites.length} convite(s) encontrado(s):\n`);

  invites.forEach((invite, index) => {
    const isExpired = new Date() > invite.expiresAt;
    const statusEmoji = invite.status === 'pending' ? '⏳' : 
                       invite.status === 'accepted' ? '✅' : 
                       invite.status === 'rejected' ? '❌' : '❓';
    
    console.log(`${index + 1}. ${statusEmoji} Convite para: ${invite.email}`);
    console.log(`   Família: ${invite.family.name}`);
    console.log(`   Convidado por: ${invite.inviter.name} (${invite.inviter.email})`);
    console.log(`   Papel: ${invite.role}`);
    console.log(`   Status: ${invite.status}${isExpired ? ' (EXPIRADO)' : ''}`);
    console.log(`   Token: ${invite.token}`);
    console.log(`   Link: http://localhost:3003/families/accept-invite/${invite.token}`);
    console.log(`   Criado em: ${invite.createdAt.toLocaleString('pt-BR')}`);
    console.log(`   Expira em: ${invite.expiresAt.toLocaleString('pt-BR')}`);
    console.log('');
  });

  // Estatísticas
  const pending = invites.filter(i => i.status === 'pending').length;
  const accepted = invites.filter(i => i.status === 'accepted').length;
  const rejected = invites.filter(i => i.status === 'rejected').length;
  const expired = invites.filter(i => new Date() > i.expiresAt && i.status === 'pending').length;

  console.log('📊 Estatísticas:');
  console.log(`   Pendentes: ${pending}`);
  console.log(`   Aceitos: ${accepted}`);
  console.log(`   Rejeitados: ${rejected}`);
  console.log(`   Expirados: ${expired}`);
}

checkInvites()
  .then(() => {
    console.log('\n✅ Verificação concluída');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro ao verificar convites:', error);
    process.exit(1);
  });
