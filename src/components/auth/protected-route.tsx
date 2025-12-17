'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode, useState } from 'react';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    // Aguardar um pouco mais antes de redirecionar para dar tempo da sessão ser estabelecida
    if (status === 'unauthenticated' && !isRedirecting) {
      console.log('[ProtectedRoute] Usuário não autenticado, redirecionando para login');
      setIsRedirecting(true);
      
      // Pequeno delay para permitir que a sessão seja estabelecida após OAuth
      setTimeout(() => {
        router.push('/auth/signin');
      }, 500);
    }
  }, [status, router, isRedirecting]);

  // Mostrar loading por mais tempo para dar chance da sessão ser estabelecida
  if (status === 'loading' || isRedirecting) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {isRedirecting ? 'Redirecionando...' : 'Carregando...'}
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  // Log da sessão para debug
  console.log('[ProtectedRoute] Sessão estabelecida:', {
    userId: (session.user as any)?.id,
    email: session.user?.email,
    isGoogleLogin: (session.user as any)?.isGoogleLogin
  });

  return <>{children}</>;
}
