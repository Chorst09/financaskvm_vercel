'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode, useState } from 'react';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);

  useEffect(() => {
    if (status === 'loading') {
      return;
    }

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
    if (status !== 'authenticated' || !session?.user?.email || isRedirecting) {
      return;
    }

    let cancelled = false;
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;
    let checking = false;
    setIsCheckingAccess(true);

    const verifyAccess = async () => {
      if (checking || cancelled) return;
      checking = true;
      try {
        const response = await fetch('/api/user/check-access', {
          method: 'GET',
          cache: 'no-store',
        });
        const data = await response.json().catch(() => ({}));

        if (cancelled) {
          return;
        }

        if (!response.ok && data?.redirect) {
          setIsRedirecting(true);
          router.replace(data.redirect);
          return;
        }

        if (data?.access === false && data?.redirect) {
          setIsRedirecting(true);
          router.replace(data.redirect);
          return;
        }

        if (!response.ok || data?.access !== true) {
          setIsCheckingAccess(true);
          return;
        }

        clearTimeout(expiryTimer);
        const expiresAt = data.trialEndsAt || data.licenseExpiry;
        if (expiresAt) {
          const remaining = new Date(expiresAt).getTime() - Date.now();
          if (Number.isFinite(remaining)) {
            expiryTimer = setTimeout(() => {
              setIsCheckingAccess(true);
              void verifyAccess();
            }, Math.min(Math.max(remaining, 1000), 2_147_483_647));
          }
        }
        setIsCheckingAccess(false);
      } catch (error) {
        console.error('[ProtectedRoute] Falha ao verificar acesso:', error);
        if (!cancelled) {
          setIsCheckingAccess(true);
        }
      } finally {
        checking = false;
      }
    };

    verifyAccess();
    const interval = setInterval(verifyAccess, 60_000);
    const onFocus = () => { void verifyAccess(); };
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      clearTimeout(expiryTimer);
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [status, session?.user?.email, isRedirecting, router]);

  // Mostrar loading por mais tempo para dar chance da sessão ser estabelecida
  if (status === 'loading' || isRedirecting || isCheckingAccess) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {isRedirecting ? 'Redirecionando...' : isCheckingAccess ? 'Verificando acesso...' : 'Carregando...'}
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
