'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode, useState } from 'react';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isCheckingLicense, setIsCheckingLicense] = useState(true);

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

  useEffect(() => {
    // Verificar status da licença quando a sessão estiver carregada
    if (status === 'authenticated' && session?.user) {
      const user = session.user as any;
      
      // Páginas que não devem ser bloqueadas
      const allowedPaths = [
        '/license-expired',
        '/plans',
        '/profile',
        '/pending-approval',
        '/account-suspended'
      ];
      
      const isAllowedPath = allowedPaths.some(path => pathname?.startsWith(path));
      
      // Verificar se o usuário está pendente de aprovação
      if (user.status === 'pending' && pathname !== '/pending-approval') {
        console.log('[ProtectedRoute] Usuário pendente, redirecionando para pending-approval');
        setIsRedirecting(true);
        router.push('/pending-approval');
        return;
      }
      
      // Verificar se a licença expirou
      if (user.licenseStatus === 'expired' && !isAllowedPath) {
        console.log('[ProtectedRoute] Licença expirada, redirecionando para license-expired');
        setIsRedirecting(true);
        router.push('/license-expired');
        return;
      }
      
      // Verificar se o trial expirou
      if (user.licenseStatus === 'trial' && user.trialEndsAt) {
        const now = new Date();
        const trialEnd = new Date(user.trialEndsAt);
        
        if (now > trialEnd && !isAllowedPath) {
          console.log('[ProtectedRoute] Trial expirado, redirecionando para license-expired');
          setIsRedirecting(true);
          router.push('/license-expired');
          return;
        }
      }
      
      setIsCheckingLicense(false);
    }
  }, [status, session, router, pathname]);

  // Mostrar loading por mais tempo para dar chance da sessão ser estabelecida
  if (status === 'loading' || isRedirecting || isCheckingLicense) {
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
    licenseStatus: (session.user as any)?.licenseStatus,
    status: (session.user as any)?.status,
    isGoogleLogin: (session.user as any)?.isGoogleLogin
  });

  return <>{children}</>;
}
