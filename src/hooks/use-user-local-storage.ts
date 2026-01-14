"use client";

import { useSession } from 'next-auth/react';
import useLocalStorage from './use-local-storage';

/**
 * Hook que adiciona isolamento por usuário ao localStorage
 * Cada usuário tem suas próprias chaves prefixadas com seu ID
 */
export function useUserLocalStorage<T>(
  baseKey: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, boolean] {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  
  // Criar chave única por usuário
  // Se não houver usuário logado, usa a chave base (para compatibilidade)
  const userKey = userId ? `user_${userId}_${baseKey}` : baseKey;
  
  return useLocalStorage<T>(userKey, initialValue);
}
