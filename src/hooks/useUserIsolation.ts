import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';

/**
 * Hook para garantir isolamento de dados entre usuários
 * Limpa localStorage/sessionStorage quando o usuário muda
 */
export function useUserIsolation() {
  const { data: session, status } = useSession();
  const previousUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;

    const currentUserId = session?.user?.id || null;
    const previousUserId = previousUserIdRef.current;

    // DESABILITADO: Não limpar mais automaticamente
    // Os dados de veículos e previsões agora ficam permanentes no localStorage
    // Apenas atualizar a referência do usuário
    if (previousUserId !== currentUserId) {
      console.log('🔄 Mudança de usuário detectada:', {
        anterior: previousUserId,
        atual: currentUserId
      });
      
      console.log('⚠️ Limpeza automática DESABILITADA - dados mantidos no localStorage');
      
      // Atualizar referência do usuário atual
      previousUserIdRef.current = currentUserId;
    }
  }, [session?.user?.id, status]);

  return {
    currentUserId: session?.user?.id || null,
    isAuthenticated: status === 'authenticated'
  };
}