'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogoDisplay } from '@/components/branding/logo-display';
import { WelcomeModal } from '@/components/auth/welcome-modal';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Eye, EyeOff, Shield, TrendingUp, PieChart, Banknote, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [hasPaymentCallback, setHasPaymentCallback] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const message = urlParams.get('message');
      const callbackUrl = urlParams.get('callbackUrl');
      const forgot = urlParams.get('forgot');
      
      if (message) {
        setSuccessMessage(decodeURIComponent(message));
      }
      
      if (callbackUrl && callbackUrl.includes('purchase')) {
        setHasPaymentCallback(true);
      }

      if (forgot === 'true') {
        setShowForgotPassword(true);
      }
    } catch (error) {
      console.error('Erro ao processar parâmetros da URL:', error);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl: '/dashboard'
      });

      if (result?.error) {
        console.log('❌ NextAuth error:', result.error);
        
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
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        try {
          const accessResponse = await fetch('/api/user/check-access');
          const accessData = await accessResponse.json();
          
          if (accessResponse.status === 403 && accessData.redirect) {
            window.location.href = accessData.redirect;
            return;
          }
        } catch (err) {
          console.error('Erro ao verificar acesso:', err);
        }
        
        console.log('✅ Mostrando modal de boas-vindas');
        setShowWelcomeModal(true);
      }
    } catch (err) {
      console.error('Erro crítico durante login:', err);
      setError('Erro ao fazer login. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipDrive = async () => {
    setShowWelcomeModal(false);
    router.push('/home');
    router.refresh();
  };

  if (showForgotPassword) {
    return <ForgotPasswordForm onBack={() => setShowForgotPassword(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 relative overflow-hidden">
      {/* Background decorativo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Lado esquerdo - Informações e benefícios */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 py-16">
          <div className="max-w-lg">
            {/* Logo principal */}
            <div className="mb-8 flex items-center space-x-4">
              <LogoDisplay 
                className="h-32 w-32"
                showText={false}
              />
            </div>

            {/* Título e descrição */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
                Transformação financeira com 
                <span className="text-blue-400 block">inteligência e simplicidade</span>
              </h1>
              <p className="text-xl text-slate-700 dark:text-gray-300 leading-relaxed">
                Controle completo das suas finanças pessoais com ferramentas inteligentes 
                e insights que realmente fazem a diferença.
              </p>
            </div>

            {/* Benefícios principais */}
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Análise Inteligente</h3>
                  <p className="text-slate-700 dark:text-gray-300">Insights automáticos sobre seus gastos e oportunidades de economia</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">100% Seguro</h3>
                  <p className="text-slate-700 dark:text-gray-300">Seus dados protegidos com criptografia de nível bancário</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <PieChart className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Controle Total</h3>
                  <p className="text-slate-700 dark:text-gray-300">Gerencie contas, cartões, investimentos e metas em um só lugar</p>
                </div>
              </div>
            </div>

            {/* Depoimentos */}
            <div className="mt-12 space-y-6">
              <div className="bg-white/70 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    M
                  </div>
                  <div>
                    <p className="text-slate-700 dark:text-gray-300 mb-2">
                      "O Finanças Zen mudou completamente minha vida financeira. Consegui economizar R$ 2.847,50 no primeiro mês!"
                    </p>
                    <p className="text-sm text-slate-500 dark:text-gray-400">— Maria Silva, Empresária</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/70 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    J
                  </div>
                  <div>
                    <p className="text-slate-700 dark:text-gray-300 mb-2">
                      "Finalmente consigo ver onde meu dinheiro vai. As previsões são incríveis, economizei R$ 1.234,80 só com cartão!"
                    </p>
                    <p className="text-sm text-slate-500 dark:text-gray-400">— João Santos, Desenvolvedor</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lado direito - Formulário de login */}
        <div className="w-full lg:w-1/2 flex items-start justify-center px-4 py-8 pt-16">
          <div className="w-full max-w-md">
            {/* Logo mobile */}
            <div className="lg:hidden text-center mb-6">
              <div className="flex items-center justify-center space-x-3">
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

            <Card className="backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl">
              <CardHeader className="space-y-2 pb-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <ArrowRight className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                    {hasPaymentCallback ? 'Finalize sua compra' : 'Bem-vindo de volta'}
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-gray-300 mt-1 text-sm">
                    {hasPaymentCallback ? 
                      'Faça login para acessar o checkout seguro' : 
                      'Entre na sua conta para continuar sua jornada financeira'
                    }
                  </CardDescription>
                </div>

                {hasPaymentCallback && (
                  <div className="bg-green-900/30 border border-green-700 rounded-xl p-4 mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="font-medium text-green-300">Conta criada</span>
                      </div>
                      <div className="flex-1 h-px bg-slate-600 mx-4"></div>
                      <div className="flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
                        <span className="font-medium text-blue-300">Pagamento</span>
                      </div>
                    </div>
                    <p className="text-sm text-blue-300 flex items-center">
                      <Shield className="w-4 h-4 mr-1" />
                      Checkout 100% seguro e criptografado
                    </p>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl flex items-start space-x-2">
                    <div className="w-5 h-5 rounded-full bg-red-200 dark:bg-red-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-red-500 dark:bg-red-400 rounded-full"></div>
                    </div>
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {successMessage && (
                  <div className={`px-4 py-3 rounded-xl flex items-start space-x-2 border ${
                    successMessage.includes('pagamento') 
                      ? 'bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-700 text-orange-700 dark:text-orange-300' 
                      : 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                  }`}>
                    {successMessage.includes('pagamento') ? (
                      <Banknote className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    )}
                    <span className="text-sm">{successMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">
                      Email
                    </label>
                    <Input
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">
                      Senha
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                        className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                        disabled={loading}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                      disabled={loading}
                    >
                      Esqueci minha senha
                    </button>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2" 
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Entrando...</span>
                      </>
                    ) : (
                      <>
                        <span>Entrar</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="text-center">
                  <span className="text-sm text-slate-500 dark:text-gray-400">Não tem conta? </span>
                  <Link 
                    href="/auth/signup" 
                    className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                  >
                    Criar conta gratuita
                  </Link>
                </div>

                {/* Garantias de segurança */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-center space-x-6 text-xs text-slate-500 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Shield className="w-3 h-3" />
                      <span>SSL 256-bit</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>LGPD Compliant</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Dados Protegidos</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <WelcomeModal
        open={showWelcomeModal}
        onClose={handleSkipDrive}
      />

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
