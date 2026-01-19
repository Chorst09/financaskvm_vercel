import { prisma } from './prisma';

/**
 * Obtém o familyId do usuário logado
 * Por padrão, retorna a primeira família onde o usuário é membro
 * @param userId ID do usuário
 * @returns familyId ou null se não encontrado
 */
export async function getUserFamilyId(userId: string): Promise<string | null> {
  const membership = await prisma.familyMember.findFirst({
    where: {
      userId,
      // Priorizar famílias onde é owner ou admin
      role: { in: ['owner', 'admin', 'member', 'viewer'] }
    },
    orderBy: [
      // Ordenar por role (owner primeiro, depois admin, etc)
      { role: 'asc' },
      { joinedAt: 'asc' }
    ],
    select: {
      familyId: true
    }
  });

  return membership?.familyId || null;
}

/**
 * Obtém todas as famílias do usuário
 * @param userId ID do usuário
 * @returns Array de famílias com informações de membership
 */
export async function getUserFamilies(userId: string) {
  const memberships = await prisma.familyMember.findMany({
    where: { userId },
    include: {
      family: {
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true
                }
              }
            }
          }
        }
      }
    },
    orderBy: [
      { role: 'asc' },
      { joinedAt: 'asc' }
    ]
  });

  return memberships.map(m => ({
    familyId: m.familyId,
    role: m.role,
    joinedAt: m.joinedAt,
    family: m.family
  }));
}

/**
 * Verifica se o usuário tem acesso a uma família específica
 * @param userId ID do usuário
 * @param familyId ID da família
 * @returns Informações sobre o acesso
 */
export async function checkFamilyAccess(userId: string, familyId: string) {
  const membership = await prisma.familyMember.findUnique({
    where: {
      familyId_userId: {
        familyId,
        userId
      }
    }
  });

  if (!membership) {
    return {
      allowed: false,
      role: null,
      canView: false,
      canEdit: false,
      canManage: false,
      canInvite: false
    };
  }

  const role = membership.role;
  
  return {
    allowed: true,
    role,
    canView: true, // Todos podem visualizar
    canEdit: ['owner', 'admin', 'member'].includes(role),
    canManage: ['owner', 'admin'].includes(role),
    canInvite: ['owner', 'admin'].includes(role)
  };
}

/**
 * Cria uma família padrão para um novo usuário
 * @param userId ID do usuário
 * @param userName Nome do usuário (opcional)
 * @returns Família criada
 */
export async function createDefaultFamily(userId: string, userName?: string) {
  const familyName = userName ? `${userName} - Família` : 'Minha Família';
  
  const family = await prisma.family.create({
    data: {
      name: familyName,
      description: 'Família criada automaticamente',
      members: {
        create: {
          userId,
          role: 'owner'
        }
      }
    },
    include: {
      members: true
    }
  });

  return family;
}

/**
 * Obtém o familyId efetivo para queries
 * Se o usuário tiver múltiplas famílias, pode especificar qual usar
 * @param userId ID do usuário
 * @param requestedFamilyId ID da família solicitada (opcional)
 * @returns familyId e informações de acesso
 */
export async function getEffectiveFamilyId(
  userId: string,
  requestedFamilyId?: string | null
): Promise<{
  familyId: string;
  access: Awaited<ReturnType<typeof checkFamilyAccess>>;
}> {
  // Se foi especificada uma família, verificar acesso
  if (requestedFamilyId) {
    const access = await checkFamilyAccess(userId, requestedFamilyId);
    
    if (access.allowed) {
      return { familyId: requestedFamilyId, access };
    }
  }

  // Caso contrário, usar a família padrão do usuário
  let familyId = await getUserFamilyId(userId);
  
  if (!familyId) {
    // Se não tem família, criar uma automaticamente
    console.log('⚠️ Usuário sem família, criando família padrão...');
    try {
      // Buscar dados do usuário para criar família
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true }
      });
      
      const family = await createDefaultFamily(userId, user?.name || undefined);
      familyId = family.id;
      console.log(`✅ Família criada automaticamente: ${family.name} (${family.id})`);
    } catch (error) {
      console.error('❌ Erro ao criar família padrão:', error);
      throw new Error('Erro ao configurar família do usuário. Tente fazer logout e login novamente.');
    }
  }

  const access = await checkFamilyAccess(userId, familyId);
  
  return { familyId, access };
}

/**
 * Valida se um recurso pertence à família do usuário
 * Útil para prevenir IDOR (Insecure Direct Object Reference)
 * @param userId ID do usuário
 * @param resourceFamilyId familyId do recurso sendo acessado
 * @returns true se o acesso é permitido
 */
export async function validateFamilyResource(
  userId: string,
  resourceFamilyId: string
): Promise<boolean> {
  const access = await checkFamilyAccess(userId, resourceFamilyId);
  return access.allowed;
}

/**
 * Obtém estatísticas da família
 * @param familyId ID da família
 * @returns Estatísticas da família
 */
export async function getFamilyStats(familyId: string) {
  const [
    membersCount,
    transactionsCount,
    bankAccountsCount,
    creditCardsCount,
    vehiclesCount
  ] = await Promise.all([
    prisma.familyMember.count({ where: { familyId } }),
    prisma.transaction.count({ where: { familyId } }),
    prisma.bankAccount.count({ where: { familyId } }),
    prisma.creditCard.count({ where: { familyId } }),
    prisma.vehicle.count({ where: { familyId } })
  ]);

  return {
    membersCount,
    transactionsCount,
    bankAccountsCount,
    creditCardsCount,
    vehiclesCount
  };
}
