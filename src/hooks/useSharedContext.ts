import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SharedContextState {
  // ID do usuário cujos dados estão sendo visualizados
  activeUserId: string | null;
  // Informações do acesso compartilhado (se estiver visualizando dados de outro usuário)
  sharedAccess: {
    id: string;
    ownerId: string;
    ownerName: string;
    ownerEmail: string;
    role: 'viewer' | 'editor' | 'admin';
  } | null;
  // Ações
  setActiveContext: (userId: string, sharedAccess?: SharedContextState['sharedAccess']) => void;
  clearContext: () => void;
  isViewingShared: () => boolean;
  canEdit: () => boolean;
  canManage: () => boolean;
}

export const useSharedContext = create<SharedContextState>()(
  persist(
    (set, get) => ({
      activeUserId: null,
      sharedAccess: null,

      setActiveContext: (userId, sharedAccess) => {
        set({
          activeUserId: userId,
          sharedAccess: sharedAccess || null
        });
      },

      clearContext: () => {
        set({
          activeUserId: null,
          sharedAccess: null
        });
      },

      isViewingShared: () => {
        return get().sharedAccess !== null;
      },

      canEdit: () => {
        const { sharedAccess } = get();
        if (!sharedAccess) return true; // Próprios dados, pode editar
        return ['editor', 'admin'].includes(sharedAccess.role);
      },

      canManage: () => {
        const { sharedAccess } = get();
        if (!sharedAccess) return true; // Próprios dados, pode gerenciar
        return sharedAccess.role === 'admin';
      }
    }),
    {
      name: 'shared-context-storage'
    }
  )
);
