'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
            displayName: '30 Dias',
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
            name: '12_months',
            displayName: '12 Meses',
            durationDays: 365,
            price: 299.90,
            features: [
              'Acesso completo por 12 meses',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              '2 meses grátis'
            ],
            isActive: true
          },
          {
            id: '3',
            name: '24_months',
            displayName: '24 Meses',
            durationDays: 730,
            price: 499.90,
            features: [
              'Acesso completo por 24 meses',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              '6 meses grátis'
            ],
            isActive: true
          },
          {
            id: '4',
            name: '36_months',
            displayName: '36 Meses',
            durationDays: 1095,
            price: 699.90,
            features: [
              'Acesso completo por 36 meses',
              'Backup automático no Google Drive',
              'Suporte VIP',
              'Todas as funcionalidades',
              '12 meses grátis'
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
          displayName: '30 Dias',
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
          name: '12_months',
          displayName: '12 Meses',
          durationDays: 365,
          price: 299.90,
          features: [
            'Acesso completo por 12 meses',
            'Backup automático no Google Drive',
            'Suporte prioritário',
            'Todas as funcionalidades',
            '2 meses grátis'
          ],
          isActive: true
        },
        {
          id: '3',
          name: '24_months',
          displayName: '24 Meses',
          durationDays: 730,
          price: 499.90,
          features: [
            'Acesso completo por 24 meses',
            'Backup automático no Google Drive',
            'Suporte prioritário',
            'Todas as funcionalidades',
            '6 meses grátis'
          ],
          isActive: true
        },
        {
          id: '4',
          name: '36_months',
          displayName: '36 Meses',
          durationDays: 1095,
          price: 699.90,
          features: [
            'Acesso completo por 36 meses',
            'Backup automático no Google Drive',
            'Suporte VIP',
            'Todas as funcionalidades',
            '12 meses grátis'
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
      // Se já logado, vai direto para a compra protegida
      router.push(`/purchase?planId=${plan.id}`);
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
        card: 'border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20',
        text: 'text-emerald-800 dark:text-emerald-200',
        price: 'text-emerald-600 dark:text-emerald-400',
        icon: 'bg-emerald-500',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
        button: 'bg-emerald-600 hover:bg-emerald-700'
      },
      {
        card: 'border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
        text: 'text-blue-800 dark:text-blue-200',
        price: 'text-blue-600 dark:text-blue-400',
        icon: 'bg-blue-500',
        badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
        button: 'bg-blue-600 hover:bg-blue-700'
      },
      {
        card: 'border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
        text: 'text-purple-800 dark:text-purple-200',
        price: 'text-purple-600 dark:text-purple-400',
        icon: 'bg-purple-500',
        badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200',
        button: 'bg-purple-600 hover:bg-purple-700'
      },
      {
        card: 'border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20',
        text: 'text-orange-800 dark:text-orange-200',
        price: 'text-orange-600 dark:text-orange-400',
        icon: 'bg-orange-500',
        badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200',
        button: 'bg-orange-600 hover:bg-orange-700'
      }
    ];
    return colors[index % colors.length];
  };

  const getPopularBadge = (plan: LicensePlan) => {
    // Marcar planos de 12 meses como populares
    if (plan.name === '12_months') {
      return (
        <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold shadow-lg">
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
        <Badge className="absolute -top-2 -left-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg">
          💰 Melhor Valor
        </Badge>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Carregando planos...</h2>
          <p className="text-gray-600">Aguarde enquanto buscamos os melhores planos para você</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <Crown className="w-4 h-4" />
            Planos Premium
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Escolha o Plano Ideal
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-4">
            Desbloqueie todo o potencial da plataforma com recursos avançados e suporte prioritário
          </p>
          {status !== 'authenticated' && (
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg max-w-2xl mx-auto">
              <p className="text-sm">
                💡 <strong>Como funciona:</strong> Escolha seu plano → Crie sua conta → Pague com segurança → Acesso liberado!
              </p>
            </div>
          )}
        </div>

        {/* Planos */}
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
                          Adquirir Plano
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
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100">
          <h3 className="text-2xl font-bold text-center mb-8 text-gray-900">
            Por que escolher o Finanças em Mãos?
          </h3>
          
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">100% Seguro</h4>
              <p className="text-gray-600">
                Pagamentos processados pelo Mercado Pago com máxima segurança e criptografia
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">Ativação Instantânea</h4>
              <p className="text-gray-600">
                Sua licença é ativada automaticamente após a confirmação do pagamento
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">Suporte Completo</h4>
              <p className="text-gray-600">
                Suporte técnico e atualizações incluídas durante toda a vigência
              </p>
            </div>
          </div>

          {/* Métodos de Pagamento */}
          <div className="border-t border-gray-200 pt-8">
            <div className="text-center mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                Formas de Pagamento Aceitas
              </h4>
              <p className="text-gray-600 text-sm">
                Processamento seguro via Mercado Pago
              </p>
            </div>
            
            <div className="flex justify-center items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg px-4 py-3 shadow-sm border border-blue-200">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Cartão de Crédito</span>
              </div>
              <div className="flex items-center gap-2 bg-gradient-to-r from-green-50 to-green-100 rounded-lg px-4 py-3 shadow-sm border border-green-200">
                <Zap className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">PIX</span>
              </div>
              <div className="flex items-center gap-2 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg px-4 py-3 shadow-sm border border-orange-200">
                <Shield className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Boleto</span>
              </div>
            </div>
          </div>
        </div>

        {/* Voltar */}
        <div className="text-center">
          <Link href="/">
            <Button variant="outline" size="lg" className="gap-2">
              ← Voltar ao Início
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}