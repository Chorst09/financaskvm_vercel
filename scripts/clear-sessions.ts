import { prisma } from '../src/lib/prisma';

async function clearSessions() {
  try {
    // Limpar todas as sessões do NextAuth
    const deletedSessions = await prisma.session.deleteMany({});
    console.log(`🗑️  ${deletedSessions.count} sessões removidas`);

    // Limpar todas as contas (accounts) se necessário
    const deletedAccounts = await prisma.account.deleteMany({});
    console.log(`🗑️  ${deletedAccounts.count} contas OAuth removidas`);

    // Limpar tokens de verificação
    const deletedTokens = await prisma.verificationToken.deleteMany({});
    console.log(`🗑️  ${deletedTokens.count} tokens de verificação removidos`);

    console.log('✅ Todas as sessões foram limpas!');
    console.log('💡 Agora tente fazer login novamente');

  } catch (error) {
    console.error('❌ Erro ao limpar sessões:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearSessions();