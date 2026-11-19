'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MercadoPagoCheckout } from '@/components/payments/mercadopago-checkout';
import { Loader2, Check, Crown, Zap, Shield, Star, ShieldCheck, Sparkles } from 'lucide-react';
import type { LicensePlan } from '@/lib/types';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

export default function PurchasePage() {
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<LicensePlan | null>(null);
  const [autoStartCheckout, setAutoStartCheckout] = useState(false);
  
  // Verificar se há um plano pré-selecionado na URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const planId = urlParams.get('planId');
    const autoStart = urlParams.get('autoStart') === 'true';
    
    if (planId && plans.length > 0) {
      const plan = plans.find(p => p.id === planId);
      if (plan) {
        setSelectedPlan(plan);
        // Se veio com autoStart=true ou planId, inicia checkout automaticamente
        setAutoStartCheckout(true);
      }
    }
  }, [plans]);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      const data = await response.json();
      setPlans(data || []);
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    } finally {
      setLoading(false);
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
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
      },
      {
        card: 'border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
        text: 'text-blue-800 dark:text-blue-200',
        price: 'text-blue-600 dark:text-blue-400',
        icon: 'bg-blue-500',
        badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
      },
      {
        card: 'border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
        text: 'text-purple-800 dark:text-purple-200',
        price: 'text-purple-600 dark:text-purple-400',
        icon: 'bg-purple-500',
        badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200'
      },
      {
        card: 'border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20',
        text: 'text-orange-800 dark:text-orange-200',
        price: 'text-orange-600 dark:text-orange-400',
        icon: 'bg-orange-500',
        badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200'
      }
    ];
    return colors[index % colors.length];
  };

  const getPopularBadge = (plan: LicensePlan) => {
    // Marcar planos de 12 meses como populares
    if (plan.name === '12_months') {
      return (
        <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-yellow-900 font-semibold">
          🔥 Popular
        </Badge>
      );
    }
    return null;
  };

  const getBestValueBadge = (plan: LicensePlan) => {
    // Marcar planos de 24+ meses como melhor valor
    if (plan.name === '24_months' || plan.name === '36_months') {
      return (
        <Badge className="absolute -top-2 -left-2 bg-gradient-to-r from-green-400 to-green-600 text-green-900 font-semibold">
          💰 Melhor Valor
        </Badge>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-muted-foreground">Carregando planos...</p>
        </div>
      </div>
    );
  }

  if (selectedPlan) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Finalizar Compra</h1>
            <p className="text-muted-foreground">
              {autoStartCheckout ? 
                'Redirecionando para o pagamento...' : 
                'Complete seu pagamento para ativar sua licença'
              }
            </p>
          </div>

          {autoStartCheckout && (
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Iniciando checkout automaticamente...</span>
              </div>
              <p className="text-sm">Você será redirecionado para o Mercado Pago em instantes</p>
            </div>
          )}

          <MercadoPagoCheckout 
            plan={selectedPlan}
            autoStart={autoStartCheckout}
            onSuccess={() => {
              // Redirecionar ou mostrar sucesso
              console.log('Pagamento iniciado com sucesso');
            }}
          />

          <div className="text-center">
            <button
              onClick={() => setSelectedPlan(null)}
              className="text-sm text-muted-foreground hover:text-foreground underline"
            >
              ← Voltar aos planos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Planos & Licenciamento"
        subtitle="Desbloqueie todo o potencial do Finanças Zen com acesso completo a todas as funcionalidades"
        icon={Crown}
        iconColor="emerald"
        badge="Planos Oficiais"
      />

      <ZenV2KpiCards
        cards={[
          {
            title: 'Recursos Premium',
            value: 'Ilimitado',
            color: 'emerald',
            badge: '100% Liberado',
            badgePositive: true,
            icon: Sparkles,
            footNote: 'Sem limite de transações e contas',
          },
          {
            title: 'Garantia Zen',
            value: '7 Dias',
            color: 'cyan',
            badge: 'Incondicional',
            badgePositive: true,
            icon: ShieldCheck,
            footNote: 'Devolução garantida sem burocracia',
          },
          {
            title: 'Segurança Total',
            value: 'SSL 256-bit',
            color: 'purple',
            badge: 'Mercado Pago',
            badgePositive: true,
            icon: Shield,
            footNote: 'Pagamentos criptografados de ponta a ponta',
          },
          {
            title: 'Liberação da Licença',
            value: 'Instantânea',
            color: 'amber',
            badge: 'Pix ou Cartão',
            badgePositive: true,
            icon: Zap,
            footNote: 'Acesso imediato após confirmação',
          },
        ]}
      />

        {/* Planos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, index) => {
            const Icon = getPlanIcon(index);
            const colors = getPlanColors(index);
            
            return (
              <Card 
                key={plan.id} 
                className={`relative border-l-4 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 ${colors.card}`}
                onClick={() => setSelectedPlan(plan)}
              >
                {getPopularBadge(plan)}
                {getBestValueBadge(plan)}
                
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 rounded-full ${colors.icon} mx-auto mb-4 flex items-center justify-center`}>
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
                      R$ {plan.price.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      R$ {(plan.price / plan.durationDays).toFixed(2)}/dia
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
                    <div className={`w-full py-3 px-4 rounded-lg text-center font-semibold transition-colors ${colors.icon} text-white hover:opacity-90`}>
                      Escolher Plano
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Garantias e Informações */}
        <div className="bg-muted/30 rounded-lg p-6 text-center space-y-4">
          <h3 className="text-xl font-semibold">Por que escolher o Finanças Neon?</h3>
          
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Shield className="h-8 w-8 mx-auto text-green-600" />
              <h4 className="font-medium">100% Seguro</h4>
              <p className="text-sm text-muted-foreground">
                Pagamentos processados pelo Mercado Pago com máxima segurança
              </p>
            </div>
            
            <div className="space-y-2">
              <Zap className="h-8 w-8 mx-auto text-blue-600" />
              <h4 className="font-medium">Ativação Instantânea</h4>
              <p className="text-sm text-muted-foreground">
                Sua licença é ativada automaticamente após a confirmação do pagamento
              </p>
            </div>
            
            <div className="space-y-2">
              <Star className="h-8 w-8 mx-auto text-purple-600" />
              <h4 className="font-medium">Suporte Completo</h4>
              <p className="text-sm text-muted-foreground">
                Suporte técnico e atualizações incluídas durante toda a vigência
              </p>
            </div>
          </div>
        </div>
    </div>
  );
}