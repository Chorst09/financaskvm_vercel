import { useSession } from 'next-auth/react';
import { useSharedContext } from './useSharedContext';
import { useEffect } from 'react';
import { setGlobalViewAsUserId } from '@/lib/api-client';

/**
 * Hook que retorna o ID do usuário ativo (próprio ou compartilhado)
 * e informações sobre permissões
 */
export function useActiveUserId() {
  const { data: session } = useSession();
  const { activeUserId, sharedAccess, isViewingShared, canEdit, canManage } = useSharedContext();

  // Se tem activeUserId definido, usa ele
  // Senão, usa o ID do usuário logado
  const userId = activeUserId || session?.user?.id || null;

  // Atualizar o contexto global do api-client
  useEffect(() => {
    if (isViewingShared() && userId && userId !== session?.user?.id) {
      setGlobalViewAsUserId(userId);
    } else {
      setGlobalViewAsUserId(null);
    }
  }, [userId, session?.user?.id, isViewingShared]);

  return {
    userId,
    isOwnData: !isViewingShared(),
    isSharedData: isViewingShared(),
    sharedAccess,
    canEdit: canEdit(),
    canManage: canManage(),
    isViewer: sharedAccess?.role === 'viewer',
    isEditor: sharedAccess?.role === 'editor',
    isAdmin: sharedAccess?.role === 'admin',
  };
}
