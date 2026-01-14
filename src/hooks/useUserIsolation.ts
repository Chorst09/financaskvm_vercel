import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';

/**
 * Hook para garantir isolamento de dados entre usuários
 * Limpa localStorage quando o usuário muda
 */
export function useUserIsolation() {
  const { data: session, status } = useSession();
  const previousUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;

    const currentUserId = session?.user?.id || null;
    const previousUserId = previousUserIdRef.current;

    // Se mudou de usuário (incluindo de null para um usuário ou vice-versa)
    if (previousUserId !== null && previousUserId !== currentUserId) {
      console.log('🔄 Mudança de usuário detectada:', {
        anterior: previousUserId,
        atual: currentUserId
      });
      
      // Limpar TODOS os dados do localStorage relacionados ao sistema
      const keysToKeep = ['theme', 'language']; // Manter apenas preferências gerais
      const allKeys = Object.keys(localStorage);
      
      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
          console.log('🗑️ Removido:', key);
        }
      });
      
      console.log('✅ localStorage limpo para novo usuário');
    }
    
    // Atualizar referência do usuário atual
    previousUserIdRef.current = currentUserId;
  }, [session?.user?.id, status]);

  return {
    currentUserId: session?.user?.id || null,
    isAuthenticated: status === 'authenticated'
  };
}