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

    // Verificar se dados foram restaurados do banco para este usuário
    const restoredUserId = typeof window !== 'undefined' 
      ? localStorage.getItem('dataRestoredForUser') 
      : null;
    
    const skipClear = restoredUserId === currentUserId;

    // Se o usuário mudou E não é o mesmo usuário que restaurou os dados
    if (previousUserId !== currentUserId && !skipClear) {
      console.log('🔄 Mudança de usuário detectada:', {
        anterior: previousUserId,
        atual: currentUserId,
        dadosRestauradosPara: restoredUserId
      });

      // Limpar todos os dados locais para evitar vazamento
      if (typeof window !== 'undefined') {
        console.log('🧹 Limpando dados locais para isolamento de usuário...');
        
        try {
          localStorage.clear();
          sessionStorage.clear();
          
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
    } else if (skipClear && previousUserId !== currentUserId) {
      console.log('⚠️ Limpeza de dados pulada - dados restaurados para este usuário');
      // Atualizar referência sem limpar
      previousUserIdRef.current = currentUserId;
    } else if (previousUserId === currentUserId) {
      // Mesmo usuário, não fazer nada
      console.log('✅ Mesmo usuário, mantendo dados');
    }
  }, [session?.user?.id, status]);

  return {
    currentUserId: session?.user?.id || null,
    isAuthenticated: status === 'authenticated'
  };
}