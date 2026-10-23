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
        card: 'border-sky-300/60 bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 shadow-2xl shadow-sky-950/35 ring-1 ring-white/20',
        text: 'text-white',
        price: 'text-cyan-50',
        icon: 'bg-gradient-to-br from-cyan-300 via-sky-400 to-blue-600 shadow-xl shadow-cyan-950/30',
        badge: 'bg-cyan-100 text-blue-900 border border-cyan-200',
        button: 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:via-blue-500 hover:to-indigo-500 shadow-xl shadow-blue-950/30',
        check: 'bg-cyan-200/20 text-cyan-50 ring-cyan-100/40',
        glow: 'from-cyan-200/35 to-transparent'
      },
      {
        card: 'border-emerald-300/60 bg-gradient-to-br from-emerald-400 via-teal-600 to-cyan-700 shadow-2xl shadow-emerald-950/35 ring-1 ring-white/20',
        text: 'text-white',
        price: 'text-emerald-50',
        icon: 'bg-gradient-to-br from-lime-200 via-emerald-400 to-teal-600 shadow-xl shadow-emerald-950/30',
        badge: 'bg-emerald-100 text-emerald-900 border border-emerald-200',
        button: 'bg-gradient-to-r from-lime-400 via-emerald-500 to-teal-600 hover:from-lime-300 hover:via-emerald-400 hover:to-teal-500 shadow-xl shadow-emerald-950/30',
        check: 'bg-emerald-200/20 text-emerald-50 ring-emerald-100/40',
        glow: 'from-emerald-200/35 to-transparent'
      },
      {
        card: 'border-violet-300/60 bg-gradient-to-br from-violet-500 via-fuchsia-600 to-rose-600 shadow-2xl shadow-fuchsia-950/35 ring-1 ring-white/20',
        text: 'text-white',
        price: 'text-fuchsia-50',
        icon: 'bg-gradient-to-br from-violet-300 via-fuchsia-400 to-rose-500 shadow-xl shadow-fuchsia-950/30',
        badge: 'bg-fuchsia-100 text-fuchsia-900 border border-fuchsia-200',
        button: 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-500 hover:from-violet-400 hover:via-fuchsia-400 hover:to-rose-400 shadow-xl shadow-fuchsia-950/30',
        check: 'bg-fuchsia-200/20 text-fuchsia-50 ring-fuchsia-100/40',
        glow: 'from-fuchsia-200/35 to-transparent'
      },
      {
        card: 'border-amber-200/70 bg-gradient-to-br from-amber-300 via-orange-500 to-pink-600 shadow-2xl shadow-orange-950/35 ring-1 ring-white/25',
        text: 'text-white',
        price: 'text-yellow-50',
        icon: 'bg-gradient-to-br from-yellow-200 via-orange-400 to-pink-500 shadow-xl shadow-orange-950/30',
        badge: 'bg-yellow-100 text-orange-900 border border-yellow-200',
        button: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 hover:from-yellow-300 hover:via-orange-400 hover:to-pink-500 shadow-xl shadow-orange-950/30',
        check: 'bg-yellow-200/25 text-yellow-50 ring-yellow-100/50',
        glow: 'from-yellow-200/35 to-transparent'
      }
    ];
    return colors[index % colors.length];
  };

  const getPopularBadge = (plan: LicensePlan) => {
    // Marcar planos de 12 meses como populares
    if (plan.name === '12_months' || plan.durationDays === 365) {
      return (
        <Badge className="absolute -top-3 -right-3 z-20 bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-white font-bold shadow-xl border-2 border-white dark:border-gray-800 px-3 py-1 text-xs animate-pulse">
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
        <Badge className="absolute -top-3 -left-3 z-20 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white font-bold shadow-xl border-2 border-white dark:border-gray-800 px-3 py-1 text-xs">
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
	            Todos os planos incluem <strong className="text-emerald-400">7 dias grátis!</strong> Escolha seu plano e comece a usar hoje mesmo.
	          </p>
	          <div className="bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 text-emerald-100 px-6 py-4 rounded-xl max-w-2xl mx-auto">
	            <p className="text-sm font-semibold">
	              🎁 <strong>Como funciona:</strong> Teste grátis por 7 dias → Depois, pague apenas pelo período escolhido → Sem pegadinhas!
	            </p>
	          </div>
	        </div>

        {/* Card de Teste Gratuito - Posição Destacada */}
        <div className="max-w-2xl mx-auto mb-16">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 bg-emerald-400/15 backdrop-blur-sm border border-emerald-200/30 text-emerald-50 px-4 py-2 rounded-full text-sm font-semibold shadow-lg shadow-emerald-950/20">
              <Zap className="w-4 h-4" />
              Experimente Grátis
            </div>
          </div>
          
          <Card className="group relative overflow-hidden border border-emerald-200/50 bg-gradient-to-br from-emerald-400 via-teal-600 to-cyan-700 text-white shadow-2xl shadow-emerald-950/35 ring-1 ring-white/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_32px_80px_rgba(2,6,23,0.45)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(255,255,255,0.45),transparent_30%),linear-gradient(145deg,rgba(255,255,255,0.22),transparent_44%,rgba(15,23,42,0.28))]" />
            <div className="absolute -right-16 -top-14 h-40 w-80 rotate-12 rounded-3xl bg-emerald-200/25 blur-3xl transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute -bottom-12 left-8 h-28 w-64 rounded-full bg-cyan-200/20 blur-3xl" />
            <Badge className="absolute -top-3 -right-3 z-20 bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300 text-emerald-950 font-bold shadow-xl border-2 border-white px-4 py-2 text-sm">
              <Zap className="mr-1.5 h-4 w-4" />
              100% Grátis
            </Badge>
            
            <CardHeader className="relative z-10 text-center pb-4 pt-10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-lime-200 via-emerald-400 to-teal-600 mx-auto mb-5 flex items-center justify-center shadow-2xl shadow-emerald-950/30 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-3">
                <Zap className="h-10 w-10 text-white" />
              </div>
              
              <CardTitle className="text-3xl md:text-4xl font-black text-white drop-shadow-lg">
                Teste por 7 Dias
              </CardTitle>
              
              <CardDescription className="text-base md:text-lg text-emerald-50/90 max-w-md mx-auto">
                Experimente todas as funcionalidades sem compromisso
              </CardDescription>
            </CardHeader>

            <CardContent className="relative z-10 space-y-6">
              {/* Preço */}
              <div className="text-center rounded-2xl border border-white/25 bg-white/15 p-5 shadow-inner backdrop-blur-md">
                <div className="text-4xl md:text-5xl font-black leading-none text-white drop-shadow-lg mb-2">
                  GRÁTIS
                </div>
                <div className="text-base md:text-lg text-emerald-50">
                  Por 7 dias corridos
                </div>
                <div className="text-sm text-lime-100 font-semibold mt-2">
                  Sem cartão de crédito • Sem compromisso
                </div>
              </div>

              {/* Features */}
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  'Acesso completo por 7 dias',
                  'Todas as funcionalidades premium',
                  'Backup automático no Google Drive',
                  'Suporte por email',
                  'Relatórios e análises',
                  'Sem compromisso ou cobrança'
                ].map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-200/20 text-emerald-50 ring-1 ring-emerald-100/40 flex items-center justify-center flex-shrink-0 shadow-sm backdrop-blur-sm">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm text-white/90 font-medium">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* Botão */}
              <div className="pt-6">
                <Button
                  onClick={() => router.push('/auth/signup?trial=true')}
                  className="w-full bg-gradient-to-r from-lime-400 via-emerald-500 to-teal-600 hover:from-lime-300 hover:via-emerald-400 hover:to-teal-500 text-white border border-white/20 shadow-xl shadow-emerald-950/30 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] text-base md:text-lg py-6"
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 [perspective:1400px]">
          {plans.map((plan, index) => {
            const Icon = getPlanIcon(index);
            const colors = getPlanColors(index);
            const monthlyPrice = plan.price / (plan.durationDays / 30);
            
            return (
              <Card 
                key={plan.id} 
                className={`group relative overflow-hidden border cursor-pointer transition-all duration-500 hover:-translate-y-3 hover:[transform:perspective(1200px)_rotateX(4deg)_rotateY(-5deg)_translateY(-12px)] hover:shadow-[0_32px_80px_rgba(2,6,23,0.45)] ${colors.card}`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_12%,rgba(255,255,255,0.42),transparent_32%),linear-gradient(145deg,rgba(255,255,255,0.24),transparent_45%,rgba(15,23,42,0.28))]" />
                <div className={`absolute -right-10 -top-8 h-32 w-64 rotate-12 rounded-3xl bg-gradient-to-r ${colors.glow} blur-3xl transition-transform duration-500 group-hover:scale-110`} />
                <div className="absolute inset-x-6 bottom-0 h-20 rounded-t-full bg-black/20 blur-2xl" />
                {getPopularBadge(plan)}
                {getBestValueBadge(plan)}
                
                <CardHeader className="relative z-10 text-center pb-4 pt-8">
                  <div className={`w-20 h-20 rounded-2xl ${colors.icon} mx-auto mb-5 flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-3`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <CardTitle className={`text-2xl font-bold drop-shadow ${colors.text}`}>
                    {plan.displayName}
                  </CardTitle>
                  
                  <CardDescription className={`${colors.price} opacity-90`}>
                    {plan.durationDays} dias de acesso
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative z-10 space-y-6">
                  {/* Badge de Trial Grátis */}
                  <div className="bg-emerald-400/20 backdrop-blur-sm border border-emerald-300/40 text-emerald-50 px-4 py-2 rounded-lg text-center">
                    <div className="text-xs font-semibold flex items-center justify-center gap-2">
                      <Zap className="w-3.5 h-3.5" />
                      7 DIAS GRÁTIS INCLUSOS
                    </div>
                  </div>

                  {/* Preço */}
                  <div className="text-center">
                    <div className={`text-4xl font-black drop-shadow-lg ${colors.price}`}>
                      R$ {plan.price.toFixed(2).replace('.', ',')}
                    </div>
                    <div className="text-sm text-white/80">
                      R$ {monthlyPrice.toFixed(0)}/mês • Após o trial
                    </div>
                    <div className="text-xs text-emerald-200 font-semibold mt-1">
                      {plan.durationDays} dias totais ({plan.durationDays - 7} dias pagos + 7 grátis)
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full ${colors.check} ring-1 flex items-center justify-center flex-shrink-0 shadow-sm backdrop-blur-sm`}>
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm text-white/90 font-medium">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Botão */}
                  <div className="pt-4">
                    <Button
                      onClick={() => handlePlanSelect(plan)}
                      className={`w-full ${colors.button} text-white border border-white/20 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl`}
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
