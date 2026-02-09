'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogoDisplay } from '@/components/branding/logo-display';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Eye, EyeOff, CheckCircle, AlertCircle, Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState('');

  // Validar token ao carregar a página
  useEffect(() => {
    if (!token) {
      setError('Token de recuperação não encontrado');
      setTokenValid(false);
      return;
    }

    const validateToken = async () => {
      try {
        const response = await fetch(`/api/auth/reset-password?token=${token}`);
        const data = await response.json();

        if (response.ok && data.valid) {
          setTokenValid(true);
          setUserEmail(data.email);
        } else {
          setTokenValid(false);
          setError(data.error || 'Token inválido ou expirado');
        }
      } catch (err) {
        setTokenValid(false);
        setError('Erro ao validar token');
      }
    };

    validateToken();
  }, [token]);

  const validatePassword = (pwd: string) => {
    if (pwd.length < 6) {
      return 'Senha deve ter no mínimo 6 caracteres';
    }
    if (!/(?=.*[a-z])/.test(pwd)) {
      return 'Senha deve conter pelo menos uma letra minúscula';
    }
    if (!/(?=.*[A-Z])/.test(pwd)) {
      return 'Senha deve conter pelo menos uma letra maiúscula';
    }
    if (!/(?=.*\d)/.test(pwd)) {
      return 'Senha deve conter pelo menos um número';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validações
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
      } else {
        setError(data.error || 'Erro ao redefinir senha');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  // Página de sucesso
  if (success) {
    return (
      <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
          <CardHeader className="space-y-2">
            <div className="flex justify-center mb-4">
              <div className="flex items-center space-x-3">
                <LogoDisplay 
                  className="h-16 w-16"
                  showText={false}
                />
                <LogoDisplay 
                  className="text-2xl font-bold text-slate-900 dark:text-white"
                  textClassName="text-2xl font-bold text-slate-900 dark:text-white"
                  showText={true}
                />
              </div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <CardTitle className="text-2xl text-green-400">Senha Redefinida!</CardTitle>
              <CardDescription className="text-center mt-2 text-slate-600 dark:text-gray-300">
                Sua senha foi alterada com sucesso
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded-lg text-sm">
              <p className="font-medium mb-2">✅ Sucesso!</p>
              <p>
                Sua senha foi redefinida com sucesso. Agora você pode fazer login 
                com sua nova senha.
              </p>
            </div>

            <div className="bg-blue-900/30 border border-blue-700 text-blue-300 px-4 py-3 rounded-lg text-sm">
              <p className="font-medium mb-2">🔒 Dica de Segurança:</p>
              <p className="text-xs">
                Para manter sua conta segura, não compartilhe sua senha e 
                considere usar um gerenciador de senhas.
              </p>
            </div>

            <Link href="/auth/signin" className="block">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Fazer Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Token inválido ou erro
  if (tokenValid === false) {
    return (
      <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
          <CardHeader className="space-y-2">
            <div className="flex justify-center mb-4">
              <div className="flex items-center space-x-3">
                <LogoDisplay 
                  className="h-16 w-16"
                  showText={false}
                />
                <LogoDisplay 
                  className="text-2xl font-bold text-slate-900 dark:text-white"
                  textClassName="text-2xl font-bold text-slate-900 dark:text-white"
                  showText={true}
                />
              </div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <CardTitle className="text-2xl text-red-400">Token Inválido</CardTitle>
              <CardDescription className="text-center mt-2 text-slate-600 dark:text-gray-300">
                O link de recuperação não é válido
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">
              <p className="font-medium mb-2">❌ Erro:</p>
              <p>{error}</p>
            </div>

            <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-300 px-4 py-3 rounded-lg text-sm">
              <p className="font-medium mb-2">💡 Possíveis causas:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>O link expirou (válido por apenas 1 hora)</li>
                <li>O link já foi usado</li>
                <li>O link está incorreto ou incompleto</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <Link href="/auth/signin" className="block">
                <Button className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Login
                </Button>
              </Link>
              
              <Link href="/auth/signin?forgot=true" className="block">
                <Button variant="outline" className="w-full">
                  Solicitar Nova Recuperação
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading
  if (tokenValid === null) {
    return (
      <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <p className="text-slate-600 dark:text-gray-300">Validando link de recuperação...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Formulário de redefinição
  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
        <CardHeader className="space-y-2">
          <div className="flex justify-center mb-4">
            <div className="flex items-center space-x-3">
              <LogoDisplay 
                className="h-16 w-16"
                showText={false}
              />
              <LogoDisplay 
                className="text-2xl font-bold text-slate-900 dark:text-white"
                textClassName="text-2xl font-bold text-slate-900 dark:text-white"
                showText={true}
              />
            </div>
          </div>
          <CardTitle className="text-2xl text-slate-900 dark:text-white">Nova Senha</CardTitle>
          <CardDescription className="text-slate-600 dark:text-gray-300">
            Defina uma nova senha para sua conta
          </CardDescription>
          {userEmail && (
            <div className="bg-blue-900/30 border border-blue-700 text-blue-300 px-3 py-2 rounded text-sm">
              <strong>Conta:</strong> {userEmail}
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-gray-300">
                Nova Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-gray-400 w-4 h-4" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite sua nova senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="pl-10 pr-10 bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-gray-300">
                Confirmar Nova Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-gray-400 w-4 h-4" />
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirme sua nova senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="pl-10 pr-10 bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-gray-300 px-4 py-3 rounded-lg text-sm">
              <p className="font-medium mb-2">📋 Requisitos da senha:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Mínimo de 6 caracteres</li>
                <li>Pelo menos uma letra minúscula</li>
                <li>Pelo menos uma letra maiúscula</li>
                <li>Pelo menos um número</li>
              </ul>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
              disabled={loading || !password || !confirmPassword}
            >
              {loading ? 'Redefinindo...' : 'Redefinir Senha'}
            </Button>
          </form>

          <div className="text-center">
            <Link href="/auth/signin" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Voltar ao login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Loading fallback component
function ResetPasswordLoading() {
  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-gray-300">Carregando...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Main component with Suspense boundary
export default function ResetPassword() {
  return (
    <Suspense fallback={<ResetPasswordLoading />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
