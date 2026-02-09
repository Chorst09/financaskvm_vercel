'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Loader2, Check, Crown, Zap, Shield, Star, LogIn, CreditCard, ArrowRight } from 'lucide-react';

interface LicensePlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

export default function PlansPage() {
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      console.log('🔍 Frontend: Carregando planos...');
      const response = await fetch('/api/public/plans', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📋 Frontend: Planos recebidos:', data);
        setPlans(data || []);
      } else {
        // Fallback com valores corretos se a API falhar
        console.log('⚠️ API falhou, usando valores hardcoded corretos');
        setPlans([
          {
            id: '1',
            name: '30_days',
            displayName: 'Mensal',
            durationDays: 30,
            price: 29.90,
            features: [
              'Acesso completo por 30 dias',
              'Backup automático no Google Drive',
              'Suporte por email',
              'Todas as funcionalidades'
            ],
            isActive: true
          },
          {
            id: '2',
            name: '90_days',
            displayName: 'Trimestral',
            durationDays: 90,
            price: 82.50,
            features: [
              'Acesso completo por 90 dias',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              'Economia: R$ 2,40/mês'
            ],
            isActive: true
          },
          {
            id: '3',
            name: '180_days',
            displayName: 'Semestral',
            durationDays: 180,
            price: 152.40,
            features: [
              'Acesso completo por 180 dias',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              'Economia: R$ 4,50/mês'
            ],
            isActive: true
          },
          {
            id: '4',
            name: '365_days',
            displayName: 'Anual',
            durationDays: 365,
            price: 286.80,
            features: [
              'Acesso completo por 365 dias',
              'Backup automático no Google Drive',
              'Suporte VIP',
              'Todas as funcionalidades',
              'Economia: R$ 6,00/mês',
              '🏆 Melhor Preço'
            ],
            isActive: true
          }
        ]);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar planos:', error);
      // Fallback com valores corretos em caso de erro
      setPlans([
        {
          id: '1',
          name: '30_days',
          displayName: 'Mensal',
          durationDays: 30,
          price: 29.90,
          features: [
            'Acesso completo por 30 dias',
            'Backup automático no Google Drive',
            'Suporte por email',
            'Todas as funcionalidades'
          ],
          isActive: true
        },
        {
          id: '2',
          name: '90_days',
          displayName: 'Trimestral',
          durationDays: 90,
          price: 82.50,
          features: [
            'Acesso completo por 90 dias',
            'Backup automático no Google Drive',
            'Suporte prioritário',
            'Todas as funcionalidades',
            'Economia: R$ 2,40/mês'
          ],
          isActive: true
        },
        {
          id: '3',
          name: '180_days',
          displayName: 'Semestral',
          durationDays: 180,
          price: 152.40,
          features: [
            'Acesso completo por 180 dias',
            'Backup automático no Google Drive',
            'Suporte prioritário',
            'Todas as funcionalidades',
            'Economia: R$ 4,50/mês'
          ],
          isActive: true
        },
        {
          id: '4',
          name: '365_days',
          displayName: 'Anual',
          durationDays: 365,
          price: 286.80,
          features: [
            'Acesso completo por 365 dias',
            'Backup automático no Google Drive',
            'Suporte VIP',
            'Todas as funcionalidades',
            'Economia: R$ 6,00/mês',
            '🏆 Melhor Preço'
          ],
          isActive: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSelect = (plan: LicensePlan) => {
    if (status === 'authenticated') {
      // Se já logado, vai direto para o checkout do Mercado Pago
      router.push(`/purchase?planId=${plan.id}&autoStart=true`);
    } else {
      // Se não logado, vai para cadastro que redirecionará para checkout público
      router.push(`/auth/signup?callbackUrl=${encodeURIComponent(`/checkout?planId=${plan.id}`)}`);
    }
  };

  const getPlanIcon = (index: number) => {
    const icons = [Crown, Zap, Shield, Star];
    return icons[index % icons.length];
  };

  const getPlanColors = (index: number) => {
    const colors = [
      {
        card: 'border-l-4 border-l-teal-500 bg-gradient-to-br from-teal-50 via-cyan-50 to-teal-100 dark:from-teal-900/30 dark:via-cyan-900/20 dark:to-teal-800/30 shadow-lg shadow-teal-200/50 dark:shadow-teal-900/30',
        text: 'text-teal-900 dark:text-teal-100',
        price: 'text-teal-600 dark:text-teal-400',
        icon: 'bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg',
        badge: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200 border border-teal-200 dark:border-teal-700',
        button: 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 shadow-lg hover:shadow-xl'
      },
      {
        card: 'border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 dark:from-blue-900/30 dark:via-indigo-900/20 dark:to-blue-800/30 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/30',
        text: 'text-blue-900 dark:text-blue-100',
        price: 'text-blue-600 dark:text-blue-400',
        icon: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg',
        badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 border border-blue-200 dark:border-blue-700',
        button: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
      },
      {
        card: 'border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 via-fuchsia-50 to-purple-100 dark:from-purple-900/30 dark:via-fuchsia-900/20 dark:to-purple-800/30 shadow-lg shadow-purple-200/50 dark:shadow-purple-900/30',
        text: 'text-purple-900 dark:text-purple-100',
        price: 'text-purple-600 dark:text-purple-400',
        icon: 'bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-lg',
        badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200 border border-purple-200 dark:border-purple-700',
        button: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 shadow-lg hover:shadow-xl'
      },
      {
        card: 'border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 dark:from-orange-900/30 dark:via-amber-900/20 dark:to-orange-800/30 shadow-lg shadow-orange-200/50 dark:shadow-orange-900/30',
        text: 'text-orange-900 dark:text-orange-100',
        price: 'text-orange-600 dark:text-orange-400',
        icon: 'bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg',
        badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200 border border-orange-200 dark:border-orange-700',
        button: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg hover:shadow-xl'
      }
    ];
    return colors[index % colors.length];
  };

  const getPopularBadge = (plan: LicensePlan) => {
    // Marcar planos de 12 meses como populares
    if (plan.name === '12_months') {
      return (
        <Badge className="absolute -top-3 -right-3 bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-white font-bold shadow-xl border-2 border-white dark:border-gray-800 px-3 py-1 text-xs animate-pulse">
          🔥 Mais Popular
        </Badge>
      );
    }
    return null;
  };

  const getBestValueBadge = (plan: LicensePlan) => {
    // Marcar planos de 24+ meses como melhor valor
    if (plan.name === '24_months' || plan.name === '36_months') {
      return (
        <Badge className="absolute -top-3 -left-3 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white font-bold shadow-xl border-2 border-white dark:border-gray-800 px-3 py-1 text-xs">
          💰 Melhor Valor
        </Badge>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen relative bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 flex items-center justify-center">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Carregando planos...</h2>
          <p className="text-slate-700 dark:text-blue-100">Aguarde enquanto buscamos os melhores planos para você</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 p-4 md:p-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        
        {/* Estrelas animadas */}
        <div className="absolute top-10 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-twinkle"></div>
        <div className="absolute top-32 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-twinkle delay-1000"></div>
        <div className="absolute bottom-32 left-1/3 w-1.5 h-1.5 bg-white/35 rounded-full animate-twinkle delay-500"></div>
        <div className="absolute top-1/2 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-twinkle delay-2000"></div>
      </div>
	        <div className="max-w-6xl mx-auto space-y-8 relative z-10">
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>

	        {/* Header */}
	        <div className="text-center space-y-4 mb-12">
	          <div className="inline-flex items-center gap-2 bg-purple-500/20 backdrop-blur-sm border border-purple-400/30 text-purple-700 dark:text-purple-200 px-4 py-2 rounded-full text-sm font-semibold mb-6">
	            <Crown className="w-4 h-4" />
	            Planos Premium
	          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Escolha o Plano Ideal
          </h1>
	          <p className="text-xl text-slate-700 dark:text-blue-100 max-w-2xl mx-auto mb-4">
	            Desbloqueie todo o potencial da plataforma com recursos avançados e suporte prioritário
	          </p>
	          {status !== 'authenticated' && (
	            <div className="bg-blue-500/20 backdrop-blur-sm border border-blue-400/30 text-blue-800 dark:text-blue-200 px-4 py-3 rounded-lg max-w-2xl mx-auto">
	              <p className="text-sm">
	                💡 <strong>Como funciona:</strong> Escolha seu plano → Crie sua conta → Pague com segurança → Acesso liberado!
	              </p>
	            </div>
	          )}
	        </div>

        {/* Card de Teste Gratuito - Posição Destacada */}
        <div className="max-w-lg mx-auto mb-16">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-200 px-4 py-2 rounded-full text-sm font-semibold">
              <Zap className="w-4 h-4" />
              Experimente Grátis
            </div>
          </div>
          
          <Card className="relative border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-800/20 shadow-2xl hover:shadow-3xl transition-all duration-300 cursor-pointer transform hover:scale-105 border-2 border-green-200">
            <Badge className="absolute -top-3 -right-3 bg-gradient-to-r from-green-400 to-emerald-600 text-white font-bold shadow-xl border-2 border-white dark:border-gray-800 px-4 py-2 text-sm animate-pulse">
              🆓 100% GRÁTIS
            </Badge>
            
            <CardHeader className="text-center pb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 mx-auto mb-4 flex items-center justify-center shadow-xl">
                <Zap className="h-10 w-10 text-white" />
              </div>
              
              <CardTitle className="text-3xl font-bold text-green-800 dark:text-green-200">
                Teste por 7 Dias
              </CardTitle>
              
              <CardDescription className="text-lg text-green-600 dark:text-green-400">
                Experimente todas as funcionalidades sem compromisso
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Preço */}
              <div className="text-center bg-white/50 rounded-xl p-4 border border-green-200">
                <div className="text-5xl font-bold text-green-600 dark:text-green-400 mb-2">
                  GRÁTIS
                </div>
                <div className="text-lg text-gray-600 dark:text-gray-400">
                  Por 7 dias corridos
                </div>
                <div className="text-sm text-green-600 font-medium mt-2">
                  Sem cartão de crédito • Sem compromisso
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4">
                {[
                  'Acesso completo por 7 dias',
                  'Todas as funcionalidades premium',
                  'Backup automático no Google Drive',
                  'Suporte por email',
                  'Relatórios e análises',
                  'Sem compromisso ou cobrança'
                ].map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 shadow-md">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-base text-gray-700 dark:text-gray-300 font-medium">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* Botão */}
              <div className="pt-6">
                <Button
                  onClick={() => router.push('/auth/signup?trial=true')}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 text-lg py-6"
                  size="lg"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Começar Teste Gratuito Agora
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Divider */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-white/30"></div>
            <div className="bg-purple-500/20 backdrop-blur-sm border border-purple-400/30 text-purple-200 px-6 py-3 rounded-full text-sm font-semibold">
              <Crown className="w-4 h-4 inline mr-2" />
              Ou escolha um plano premium
            </div>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-white/30"></div>
          </div>
        </div>

        {/* Planos Pagos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, index) => {
            const Icon = getPlanIcon(index);
            const colors = getPlanColors(index);
            const monthlyPrice = plan.price / (plan.durationDays / 30);
            
            return (
              <Card 
                key={plan.id} 
                className={`relative border-l-4 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 ${colors.card}`}
              >
                {getPopularBadge(plan)}
                {getBestValueBadge(plan)}
                
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 rounded-full ${colors.icon} mx-auto mb-4 flex items-center justify-center shadow-lg`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <CardTitle className={`text-2xl font-bold ${colors.text}`}>
                    {plan.displayName}
                  </CardTitle>
                  
                  <CardDescription className={colors.price}>
                    {plan.durationDays} dias de acesso
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Preço */}
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${colors.price}`}>
                      R$ {plan.price.toFixed(2).replace('.', ',')}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      R$ {monthlyPrice.toFixed(0)}/mês
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full ${colors.icon} flex items-center justify-center flex-shrink-0`}>
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Botão */}
                  <div className="pt-4">
                    <Button
                      onClick={() => handlePlanSelect(plan)}
                      className={`w-full ${colors.button} text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105`}
                      size="lg"
                    >
                      {status === 'authenticated' ? (
                        <>
                          <CreditCard className="w-4 h-4 mr-2" />
                          Comprar
                        </>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4 mr-2" />
                          Criar Conta e Comprar
                        </>
                      )}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Garantias e Informações */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20">
          <h3 className="text-2xl font-bold text-center mb-8 text-white">
            Por que escolher o Finanças Zen?
          </h3>
          
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-white">100% Seguro</h4>
              <p className="text-blue-100">
                Pagamentos processados pelo Mercado Pago com máxima segurança e criptografia
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-white">Ativação Instantânea</h4>
              <p className="text-blue-100">
                Sua licença é ativada automaticamente após a confirmação do pagamento
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-white">Suporte Completo</h4>
              <p className="text-blue-100">
                Suporte técnico e atualizações incluídas durante toda a vigência
              </p>
            </div>
          </div>

          {/* Métodos de Pagamento */}
          <div className="border-t border-white/20 pt-8">
            <div className="text-center mb-6">
              <h4 className="text-lg font-semibold text-white mb-2">
                Formas de Pagamento Aceitas
              </h4>
              <p className="text-blue-100 text-sm">
                Processamento seguro via Mercado Pago
              </p>
            </div>
            
            <div className="flex justify-center items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2 bg-blue-500/20 backdrop-blur-sm rounded-lg px-4 py-3 shadow-sm border border-blue-400/30">
                <CreditCard className="w-5 h-5 text-blue-400" />
                <span className="text-sm font-medium text-white">Cartão de Crédito</span>
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 backdrop-blur-sm rounded-lg px-4 py-3 shadow-sm border border-green-400/30">
                <Zap className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium text-white">PIX</span>
              </div>
              <div className="flex items-center gap-2 bg-orange-500/20 backdrop-blur-sm rounded-lg px-4 py-3 shadow-sm border border-orange-400/30">
                <Shield className="w-5 h-5 text-orange-400" />
                <span className="text-sm font-medium text-white">Boleto</span>
              </div>
            </div>
          </div>
        </div>

        {/* Voltar */}
        <div className="text-center">
          <Link href="/">
            <Button variant="outline" size="lg" className="gap-2 border-2 border-white/30 text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 hover:border-white/50">
              ← Voltar ao Início
            </Button>
          </Link>
        </div>
      </div>
      <style jsx global>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        
        .animate-twinkle {
          animation: twinkle 2s ease-in-out infinite;
        }
        
        .delay-500 {
          animation-delay: 500ms;
        }
        
        .delay-1000 {
          animation-delay: 1000ms;
        }
        
        .delay-2000 {
          animation-delay: 2000ms;
        }
      `}</style>
    </div>
  );
}
