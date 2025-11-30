'use client';

import { useState } from 'react';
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

  const checkIfFirstLogin = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/user/first-login');
      const data = await response.json();
      return data.isFirstLogin;
    } catch (error) {
      return false;
    }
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
        
        // Verificar se é primeiro login
        const isFirstLogin = await checkIfFirstLogin();
        
        console.log('🔍 Verificando primeiro login:', isFirstLogin);
        
        if (isFirstLogin) {
          console.log('✅ Mostrando modal de boas-vindas');
          setShowWelcomeModal(true);
        } else {
          console.log('➡️ Redirecionando para home');
          router.push('/home');
          router.refresh();
        }
      }
    } catch (err) {
      setError('Erro ao fazer login');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectDrive = async () => {
    setShowWelcomeModal(false);
    
    // Marcar que o usuário conectou o Google Drive para não mostrar o modal novamente
    try {
      await fetch('/api/user/mark-google-connected', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Erro ao marcar Google Drive como conectado:', error);
    }
    
    // Redirecionar para settings onde o usuário pode conectar o Google Drive
    router.push('/settings');
  };

  const handleSkipDrive = async () => {
    setShowWelcomeModal(false);
    
    // Marcar que o usuário pulou a conexão do Google Drive
    try {
      await fetch('/api/user/mark-google-connected', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Erro ao marcar Google Drive como conectado:', error);
    }
    
    router.push('/home');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Bem-vindo</CardTitle>
          <CardDescription>Faça login na sua conta Finanças em Mãos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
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
        onConnectDrive={handleConnectDrive}
      />
    </div>
  );
}
