'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { WelcomeModal } from '@/components/auth/welcome-modal';
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkFirstLogin = async () => {
      if (status === 'loading') return;

      if (status === 'unauthenticated') {
        router.push('/auth/signin');
        return;
      }

      if (status === 'authenticated' && session?.user) {
        try {
          // CRÍTICO: Limpar todos os dados locais para evitar vazamento entre usuários
          console.log('🧹 Limpando localStorage para evitar vazamento de dados...');
          localStorage.clear();
          sessionStorage.clear();
          
          // Limpar cache do navegador se possível
          if ('caches' in window) {
            caches.keys().then(names => {
              names.forEach(name => {
                caches.delete(name);
              });
            });
          }

          // Verificar se é primeiro login
          const response = await fetch('/api/user/first-login');
          const data = await response.json();

          console.log('🔍 Callback - Verificando primeiro login:', data.isFirstLogin);

          if (data.isFirstLogin) {
            setShowWelcomeModal(true);
          } else {
            router.push('/home');
          }
        } catch (error) {
          console.error('Erro ao verificar primeiro login:', error);
          router.push('/home');
        } finally {
          setIsChecking(false);
        }
      }
    };

    checkFirstLogin();
  }, [status, session, router]);

  const handleSkipDrive = async () => {
    setShowWelcomeModal(false);

    try {
      await fetch('/api/user/mark-google-connected', {
        method: 'POST',
      });
      
      // Forçar atualização da sessão
      await fetch('/api/auth/session?update=true');
    } catch (error) {
      console.error('Erro ao marcar Google Drive como conectado:', error);
    }

    router.push('/home');
    router.refresh();
  };

  if (isChecking || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="text-sm text-muted-foreground">Verificando sua conta...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="text-sm text-muted-foreground">Redirecionando...</p>
        </div>
      </div>

      <WelcomeModal
        open={showWelcomeModal}
        onClose={handleSkipDrive}
      />
    </>
  );
}
