'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogoDisplay } from '@/components/branding/logo-display';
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
    // NÃO limpar dados locais - preservar veículos e previsões
    console.log('⚠️ Limpeza de dados DESABILITADA na página de login');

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
        console.log('❌ NextAuth error:', result.error);
        
        // Mapear erros específicos
        if (result.error === 'CredentialsSignin') {
          setError('Email ou senha inválidos');
        } else if (result.error.includes('aguardando aprovação')) {
          setError('Sua conta está aguardando aprovação do administrador');
        } else if (result.error.includes('suspensa')) {
          setError('Sua conta foi suspensa. Entre em contato com o administrador');
        } else {
          setError(result.error || 'Erro ao fazer login');
        }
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <Card className="w-full max-w-md backdrop-blur-sm bg-white/95 shadow-2xl border-0 relative z-10">
        <CardHeader className="space-y-2">
          <div className="flex justify-center mb-4">
            <LogoDisplay 
              className="h-16 w-auto"
              textClassName="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              showText={true}
            />
          </div>
          <CardTitle className="text-2xl text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Bem-vindo
          </CardTitle>
          <CardDescription className="text-center">
            {hasPaymentCallback ? 
              'Faça login para finalizar sua compra' : 
              'Faça login na sua conta'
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
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {successMessage && (
            <div className={`px-4 py-3 rounded-lg flex items-start gap-2 ${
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
              <label className="block text-sm font-medium mb-2 text-gray-700">Email</label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Senha</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200" 
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>



          <div className="text-center text-sm text-gray-600">
            Não tem conta?{' '}
            <Link href="/auth/signup" className="text-blue-600 hover:text-purple-600 font-medium hover:underline transition-colors">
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
