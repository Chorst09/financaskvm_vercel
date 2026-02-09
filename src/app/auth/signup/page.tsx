'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { LogoDisplay } from '@/components/branding/logo-display';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Check, Shield, TrendingUp, PieChart, ArrowRight, Sparkles } from 'lucide-react';

interface LicensePlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
}

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [callbackUrl, setCallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans();
    
    // Capturar callbackUrl da URL
    const urlParams = new URLSearchParams(window.location.search);
    const callback = urlParams.get('callbackUrl');
    const isTrial = urlParams.get('trial') === 'true';
    
    if (callback) {
      setCallbackUrl(decodeURIComponent(callback));
      
      // Se há um plano específico no callback, extrair o planId
      const planIdMatch = callback.match(/planId=([^&]+)/);
      if (planIdMatch) {
        const planId = planIdMatch[1];
        setSelectedPlan(planId);
      }
    }
    
    // Se é trial, não precisa selecionar plano
    if (isTrial) {
      setSelectedPlan('trial');
    }
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      const data = await response.json();
      
      // Adicionar plano TRIAL gratuito no início
      const trialPlan: LicensePlan = {
        id: 'trial',
        name: 'trial',
        displayName: '7 Dias (Trial Gratuito)',
        durationDays: 7,
        price: 0,
        features: [
          'Acesso completo ao sistema',
          'Gestão de contas bancárias',
          'Gestão de cartões de crédito',
          'Relatórios básicos',
          'Suporte por email',
        ],
      };
      
      const allPlans = [trialPlan, ...data];
      setPlans(allPlans);
      setSelectedPlan('trial'); // Seleciona TRIAL por padrão
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não correspondem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    // Verificar se é trial ou se tem plano selecionado
    const urlParams = new URLSearchParams(window.location.search);
    const isTrial = urlParams.get('trial') === 'true';
    
    if (!isTrial && !selectedPlan) {
      setError('Por favor, selecione um plano');
      return;
    }

    setLoading(true);

    try {
      // Registrar usuário com plano selecionado ou trial
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          planId: isTrial ? null : selectedPlan,
          isTrial: isTrial,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Erro ao criar conta');
      } else {
        // Após cadastro bem-sucedido, fazer login automático
        try {
          console.log('Conta criada com sucesso, iniciando login automático...');
          const { signIn } = await import('next-auth/react');
          
          const signInResult = await signIn('credentials', {
            email,
            password,
            redirect: false,
          });

          console.log('Resultado do login automático:', signInResult);

          if (signInResult?.ok && !signInResult?.error) {
            console.log('Login automático bem-sucedido, redirecionando...');
            
            // Aguardar um pouco para a sessão ser estabelecida
            setTimeout(() => {
              if (callbackUrl && callbackUrl.includes('planId=')) {
                // Se veio de um plano específico, vai para checkout
                const planIdMatch = callbackUrl.match(/planId=([^&]+)/);
                if (planIdMatch) {
                  const planId = planIdMatch[1];
                  router.push(`/checkout?planId=${planId}&email=${encodeURIComponent(email)}`);
                } else {
                  router.push('/dashboard');
                }
              } else {
                // Cadastro normal, vai para dashboard
                router.push('/dashboard');
              }
            }, 1000); // Aguardar 1 segundo para sessão ser estabelecida
          } else {
            console.error('Erro no login automático:', signInResult?.error);
            // Se login automático falhar, mostrar mensagem de sucesso e pedir para fazer login
            setError('');
            alert(`Conta criada com sucesso! ${result.message}\n\nFaça login para continuar.`);
            router.push('/auth/signin');
          }
        } catch (loginError) {
          console.error('Erro no login automático:', loginError);
          // Se login automático falhar, mostrar mensagem de sucesso e pedir para fazer login
          alert(`Conta criada com sucesso! ${result.message}\n\nFaça login para continuar.`);
          router.push('/auth/signin');
        }
      }
    } catch (err) {
      setError('Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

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
        <div className="hidden lg:flex lg:w-1/2 flex-col px-12 py-16">
          <div className="max-w-lg">
            {/* Logo principal - movido para o topo */}
            <div className="mb-8 flex items-center space-x-4">
              <LogoDisplay 
                className="h-16 w-16"
                showText={false}
              />
              <div>
                <LogoDisplay 
                  className="text-3xl font-bold text-slate-900 dark:text-white"
                  textClassName="text-3xl font-bold text-slate-900 dark:text-white"
                  showText={true}
                />
              </div>
            </div>

            {/* Título e descrição - logo após a logo */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
                Comece sua jornada
                <span className="text-blue-400 block">financeira hoje</span>
              </h1>
              <p className="text-xl text-slate-700 dark:text-gray-300 leading-relaxed">
                Junte-se a milhares de pessoas que já transformaram suas finanças 
                com nossa plataforma inteligente e segura.
              </p>
            </div>

            {/* Benefícios principais */}
            <div className="space-y-6 mb-12">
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

            {/* Estatísticas */}
            <div className="bg-white/70 dark:bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Resultados Reais dos Nossos Usuários</h3>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200 dark:border-blue-700/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">R$ 847</div>
                      <div className="text-xs text-blue-700/80 dark:text-blue-300">economia média no 1º mês</div>
                    </div>
                    <div className="text-blue-700/50 dark:text-blue-400/60">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 rounded-xl p-4 border border-green-200 dark:border-green-700/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-green-700 dark:text-green-400">4.8/5</div>
                      <div className="text-xs text-green-700/80 dark:text-green-300">avaliação dos usuários</div>
                    </div>
                    <div className="flex space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-3 h-3 rounded-full ${i < 5 ? 'bg-green-500' : 'bg-slate-300 dark:bg-gray-600'}`}></div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-purple-700 dark:text-purple-400">15k+</div>
                      <div className="text-xs text-purple-700/80 dark:text-purple-300">usuários ativos</div>
                    </div>
                    <div className="text-purple-700/50 dark:text-purple-400/60">
                      <PieChart className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-600">
                <div className="flex items-center justify-center space-x-2 text-xs text-slate-500 dark:text-gray-400">
                  <Shield className="w-3 h-3" />
                  <span>Dados baseados em pesquisa com usuários ativos nos últimos 6 meses</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lado direito - Formulário de cadastro */}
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
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                    Criar Conta
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-gray-300 mt-1 text-sm">
                    {callbackUrl ? 
                      'Crie sua conta para continuar com a compra do plano selecionado' : 
                      'Comece sua jornada financeira hoje mesmo'
                    }
                  </CardDescription>
                </div>

                {callbackUrl && (
                  <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-xl p-4 mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span className="font-medium text-blue-700 dark:text-blue-300 text-sm">Passo 1: Criar conta</span>
                      </div>
                      <div className="flex-1 h-px bg-slate-200 dark:bg-slate-600 mx-4"></div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                        <span className="text-slate-500 dark:text-gray-400 text-sm">Passo 2: Pagamento</span>
                      </div>
                    </div>
                    <p className="text-xs text-blue-700 dark:text-blue-300 flex items-center">
                      <Shield className="w-3 h-3 mr-1" />
                      Após criar sua conta, você será direcionado para finalizar a compra com segurança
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

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">Nome</label>
                    <Input
                      type="text"
                      placeholder="Seu nome"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={loading}
                      className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">Email</label>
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
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">Senha</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">Confirmar Senha</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-base font-semibold text-slate-900 dark:text-white">Selecione seu Plano</Label>
                    {loadingPlans ? (
                      <div className="text-center py-4 text-slate-500 dark:text-gray-400">
                        Carregando planos...
                      </div>
                    ) : (
                      <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan}>
                        {plans.map((plan) => (
                          <div key={plan.id} className="flex items-start space-x-3 space-y-0 relative">
                            <RadioGroupItem value={plan.id} id={plan.id} className="border-slate-300 dark:border-slate-600 text-blue-500" />
                            <Label
                              htmlFor={plan.id}
                              className={`flex-1 cursor-pointer p-4 border-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-all ${
                                plan.id === 'trial' 
                                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                                  : 'border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-700/30'
                              }`}
                            >
                              {plan.id === 'trial' && (
                                <div className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                  GRÁTIS
                                </div>
                              )}
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <p className="font-semibold text-slate-900 dark:text-white">{plan.displayName}</p>
                                  <p className="text-sm text-slate-500 dark:text-gray-400">
                                    {plan.durationDays} dias
                                  </p>
                                </div>
                                <p className={`text-lg font-bold ${plan.id === 'trial' ? 'text-green-400' : 'text-blue-400'}`}>
                                  {plan.price === 0 ? 'GRÁTIS' : `R$ ${plan.price.toFixed(2)}`}
                                </p>
                              </div>
                              {plan.features && plan.features.length > 0 && (
                                <ul className="space-y-1">
                                  {plan.features.map((feature, index) => (
                                    <li key={index} className="flex items-center text-xs text-slate-600 dark:text-gray-300">
                                      <Check className="h-3 w-3 mr-1 text-green-400" />
                                      {feature}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                      * Sua conta será ativada imediatamente com 7 dias de trial gratuito
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2" 
                    disabled={loading || loadingPlans}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Criando conta...</span>
                      </>
                    ) : (
                      <>
                        <span>Criar Conta</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="text-center">
                  <span className="text-sm text-slate-500 dark:text-gray-400">Já tem conta? </span>
                  <Link 
                    href="/auth/signin" 
                    className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                  >
                    Fazer login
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
                      <Check className="w-3 h-3" />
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
