'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WelcomeModal } from '@/components/auth/welcome-modal';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [hasPaymentCallback, setHasPaymentCallback] = useState(false);

  useEffect(() => {
    // Capturar mensagem da URL
    const urlParams = new URLSearchParams(window.location.search);
    const message = urlParams.get('message');
    const callbackUrl = urlParams.get('callbackUrl');
    
    if (message) {
      setSuccessMessage(decodeURIComponent(message));
    }
    
    if (callbackUrl && callbackUrl.includes('purchase')) {
      setHasPaymentCallback(true);
    }
  }, []);

  const checkIfFirstLogin = async (): Promise<boolean> => {
    // Sempre retorna true para mostrar o modal em todos os logins
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Email ou senha inválidos');
        return;
      }

      if (result?.ok) {
        // Aguardar um pouco para garantir que a sessão foi criada
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Verificar status da licença
        try {
          const accessResponse = await fetch('/api/user/check-access');
          const accessData = await accessResponse.json();
          
          if (accessResponse.status === 403 && accessData.redirect) {
            // Licença expirada - redirecionar para página de planos
            router.push(accessData.redirect);
            return;
          }
        } catch (err) {
          console.error('Erro ao verificar acesso:', err);
        }
        
        // Sempre mostrar o modal de boas-vindas
        console.log('✅ Mostrando modal de boas-vindas');
        setShowWelcomeModal(true);
      }
    } catch (err) {
      setError('Erro ao fazer login');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipDrive = async () => {
    setShowWelcomeModal(false);
    
    // Ir direto para home
    router.push('/home');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Bem-vindo</CardTitle>
          <CardDescription>
            {hasPaymentCallback ? 
              'Faça login para finalizar sua compra' : 
              'Faça login na sua conta Finanças em Mãos'
            }
          </CardDescription>
          {hasPaymentCallback && (
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="font-medium text-green-600">Passo 1: Conta criada ✓</span>
                <div className="flex-1 h-px bg-blue-300"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-blue-600 font-medium">Passo 2: Pagamento</span>
              </div>
              <p className="text-xs text-blue-600">🔐 Faça login para acessar o checkout seguro</p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {successMessage && (
            <div className={`px-4 py-3 rounded flex items-start gap-2 ${
              successMessage.includes('pagamento') 
                ? 'bg-orange-50 border border-orange-200 text-orange-700' 
                : 'bg-blue-50 border border-blue-200 text-blue-700'
            }`}>
              {successMessage.includes('pagamento') ? (
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                  <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd"/>
                </svg>
              ) : (
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              )}
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Senha</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">Ou continue com</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => signIn('google', { callbackUrl: hasPaymentCallback ? '/purchase' : '/home' })}
            disabled={loading}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continuar com Google
          </Button>

          <div className="text-center text-sm">
            Não tem conta?{' '}
            <Link href="/auth/signup" className="text-blue-600 hover:underline">
              Criar conta
            </Link>
          </div>
        </CardContent>
      </Card>

      <WelcomeModal
        open={showWelcomeModal}
        onClose={handleSkipDrive}
      />
    </div>
  );
}
