import { prisma } from './prisma';

/**
 * Verifica se o usuário tem acesso aos dados de outro usuário
 * @param requestingUserId ID do usuário fazendo a requisição
 * @param targetUserId ID do usuário cujos dados estão sendo acessados
 * @returns Informações sobre o acesso (se permitido)
 */
export async function checkSharedAccess(
  requestingUserId: string,
  targetUserId: string
) {
  // Se está acessando seus próprios dados, sempre permitido
  if (requestingUserId === targetUserId) {
    return {
      allowed: true,
      isOwnData: true,
      role: 'owner' as const,
      canEdit: true,
      canManage: true,
    };
  }

  // Verificar se tem acesso compartilhado
  const sharedAccess = await prisma.sharedAccess.findFirst({
    where: {
      ownerId: targetUserId,
      granteeId: requestingUserId,
      status: 'active',
    },
  });

  if (!sharedAccess) {
    return {
      allowed: false,
      isOwnData: false,
      role: null,
      canEdit: false,
      canManage: false,
    };
  }

  return {
    allowed: true,
    isOwnData: false,
    role: sharedAccess.role as 'viewer' | 'editor' | 'admin',
    canEdit: ['editor', 'admin'].includes(sharedAccess.role),
    canManage: sharedAccess.role === 'admin',
    sharedAccessId: sharedAccess.id,
  };
}

/**
 * Obtém o userId efetivo para queries
 * Se viewAsUserId for fornecido e o usuário tiver permissão, retorna viewAsUserId
 * Caso contrário, retorna o próprio userId
 */
export async function getEffectiveUserId(
  requestingUserId: string,
  viewAsUserId?: string | null
): Promise<{
  userId: string;
  access: Awaited<ReturnType<typeof checkSharedAccess>>;
}> {
  const targetUserId = viewAsUserId || requestingUserId;
  const access = await checkSharedAccess(requestingUserId, targetUserId);

  if (!access.allowed) {
    // Se não tem permissão, retorna seus próprios dados
    return {
      userId: requestingUserId,
      access: {
        allowed: true,
        isOwnData: true,
        role: 'owner' as const,
        canEdit: true,
        canManage: true,
      },
    };
  }

  return {
    userId: targetUserId,
    access,
  };
}
