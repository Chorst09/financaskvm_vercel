#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearUserSessions() {
  console.log('🧹 Limpando sessões do usuário...');

  try {
    // Limpar todas as sessões do usuário chorstconsult@gmail.com
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true }
    });

    if (!user) {
      console.error('❌ Usuário não encontrado!');
      return;
    }

    console.log('👤 Limpando sessões para:', user.email);

    // Deletar todas as sessões do usuário
    const deletedSessions = await prisma.session.deleteMany({
      where: { userId: user.id }
    });

    console.log(`✅ ${deletedSessions.count} sessões removidas`);

    // Verificar se há contas OAuth conectadas
    const accounts = await prisma.account.findMany({
      where: { userId: user.id },
      select: { provider: true, providerAccountId: true }
    });

    console.log(`📱 ${accounts.length} contas OAuth conectadas:`, accounts);

    console.log('');
    console.log('✅ Limpeza concluída!');
    console.log('💡 Agora faça logout e login novamente para criar uma nova sessão.');

  } catch (error) {
    console.error('❌ Erro ao limpar sessões:', error);
  }
}

clearUserSessions()
  .catch(console.error)
  .finally(() => prisma.$disconnect());