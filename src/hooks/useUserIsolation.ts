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

    // Verificar se há uma flag para não limpar (usada durante restauração)
    const skipClear = typeof window !== 'undefined' && 
                      localStorage.getItem('dataRestoredFromDatabase') === 'true';

    // Se o usuário mudou (incluindo login/logout)
    if (previousUserId !== currentUserId && !skipClear) {
      console.log('🔄 Mudança de usuário detectada:', {
        anterior: previousUserId,
        atual: currentUserId
      });

      // Limpar todos os dados locais para evitar vazamento
      if (typeof window !== 'undefined') {
        console.log('🧹 Limpando dados locais para isolamento de usuário...');
        
        try {
          // Salvar flag antes de limpar
          const dataRestored = localStorage.getItem('dataRestoredFromDatabase');
          
          localStorage.clear();
          sessionStorage.clear();
          
          // Restaurar flag se existia
          if (dataRestored === 'true') {
            localStorage.setItem('dataRestoredFromDatabase', 'true');
          }
          
          // Limpar cache do navegador
          if ('caches' in window) {
            caches.keys().then(names => {
              names.forEach(name => {
                caches.delete(name);
              });
            });
          }

          console.log('✅ Dados locais limpos com sucesso');
        } catch (error) {
          console.error('❌ Erro ao limpar dados locais:', error);
        }
      }

      // Atualizar referência do usuário atual
      previousUserIdRef.current = currentUserId;
    } else if (skipClear) {
      console.log('⚠️ Limpeza de dados pulada (dados restaurados do banco)');
      // Atualizar referência sem limpar
      previousUserIdRef.current = currentUserId;
    } else if (previousUserId === null && currentUserId !== null) {
      // Primeira vez que o usuário loga (previousUserId era null)
      console.log('👤 Primeiro login detectado, atualizando referência');
      previousUserIdRef.current = currentUserId;
    }
  }, [session?.user?.id, status]);

  return {
    currentUserId: session?.user?.id || null,
    isAuthenticated: status === 'authenticated'
  };
}