'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Check, Crown, CreditCard, ArrowRight, Shield, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LicensePlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

interface CheckoutPageProps {
  searchParams?: {
    planId?: string;
    email?: string;
    isTrial?: string;
  };
}

export default function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [plan, setPlan] = useState<LicensePlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isTrial, setIsTrial] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Capturar parâmetros da URL - usando Next.js searchParams ou fallback para window
    let planId: string | null = null;
    let email: string | null = null;
    let trialParam: string | null = null;

    console.log('[CHECKOUT] Ambiente:', process.env.NODE_ENV);
    console.log('[CHECKOUT] searchParams recebidos:', searchParams);

    if (searchParams?.planId && searchParams?.email) {
      // Usar searchParams do Next.js se disponível
      planId = searchParams.planId;
      email = searchParams.email;
      trialParam = searchParams.isTrial || null;
      console.log('[CHECKOUT] Usando searchParams do Next.js');
    } else {
      // Fallback para window.location.search
      try {
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          planId = urlParams.get('planId');
          email = urlParams.get('email');
          trialParam = urlParams.get('isTrial');
          console.log('[CHECKOUT] Usando window.location.search');
        }
      } catch (error) {
        console.error('[CHECKOUT] Erro ao capturar parâmetros da URL:', error);
      }
    }
    
    console.log('[CHECKOUT] Parâmetros capturados:', { planId, email, trialParam });
    
    if (email) {
      setUserEmail(email);
    }

    if (trialParam === 'true') {
      setIsTrial(true);
    }
    
    if (planId) {
      fetchPlan(planId);
    } else {
      console.warn('[CHECKOUT] planId não encontrado nos parâmetros');
      setLoading(false);
    }
  }, [searchParams]);

  const fetchPlan = async (planId: string) => {
    try {
      console.log('Buscando plano:', planId);

      // Se for trial, criar plano virtual
      if (planId === 'trial') {
        console.log('Plano trial detectado - criando plano virtual');
        const trialPlan: LicensePlan = {
          id: 'trial',
          name: 'trial',
          displayName: '7 Dias Grátis',
          durationDays: 7,
          price: 0,
          features: [
            'Acesso completo por 7 dias',
            'Todas as funcionalidades premium',
            'Backup automático no Google Drive',
            'Suporte por email',
            'Sem compromisso'
          ],
          isActive: true
        };
        setPlan(trialPlan);
        setLoading(false);
        return;
      }
      
      const response = await fetch('/api/license-plans');
      
      if (!response.ok) {
        throw new Error(`Erro ao buscar planos: ${response.status}`);
      }
      
      const plans = await response.json();
      console.log('Planos disponíveis:', plans.length);
      
      const selectedPlan = plans.find((p: LicensePlan) => p.id === planId);
      
      if (selectedPlan) {
        console.log('Plano encontrado:', selectedPlan);
        setPlan(selectedPlan);
      } else {
        console.error('Plano não encontrado:', planId);
        toast({
          title: "Plano não encontrado",
          description: "O plano selecionado não existe.",
          variant: "destructive",
        });
        setTimeout(() => {
          router.push('/plans');
        }, 2000);
      }
    } catch (error) {
      console.error('Erro ao carregar plano:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar informações do plano.",
        variant: "destructive",
      });
      setTimeout(() => {
        router.push('/plans');
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!plan) {
      console.error('[PAYMENT] Erro: Plano não selecionado');
      toast({
        title: "Erro",
        description: "Plano não selecionado",
        variant: "destructive",
      });
      return;
    }

    if (!userEmail) {
      console.error('[PAYMENT] Erro: Email do usuário não encontrado');
      toast({
        title: "Erro",
        description: "Email do usuário não encontrado",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      console.log('[PAYMENT] Iniciando pagamento completo para:', { planId: plan.id, userEmail });
      console.log('[PAYMENT] URL base:', window.location.origin);
      
      // Criar preferência de pagamento sem necessidade de login
      const response = await fetch('/api/payments/create-public-intent', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          planId: plan.id,
          userEmail: userEmail,
        }),
      });

      console.log('[PAYMENT] Resposta da API pagamento:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[PAYMENT] Erro na resposta da API:', errorText);
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('[PAYMENT] Dados retornados:', data);

      const checkoutUrl = data.isSandbox && data.sandboxInitPoint ? data.sandboxInitPoint : data.initPoint;

      if (!checkoutUrl) {
        console.error('[PAYMENT] initPoint não encontrado na resposta:', data);
        throw new Error('Link de pagamento não foi gerado');
      }

      // Redirecionar para o checkout do Mercado Pago na mesma página
      console.log('[PAYMENT] Redirecionando para Mercado Pago:', checkoutUrl);
      
      // Usar window.open como fallback se window.location.href falhar
      try {
        window.location.href = checkoutUrl;
      } catch (redirectError) {
        console.error('[PAYMENT] Erro no redirecionamento:', redirectError);
        window.open(checkoutUrl, '_self');
      }
      
    } catch (error) {
      console.error('[PAYMENT] Erro completo no pagamento:', error);
      
      // Log adicional para debug em produção
      if (error instanceof Error) {
        console.error('[PAYMENT] Stack trace:', error.stack);
      }
      
      toast({
        title: "Erro no pagamento",
        description: error instanceof Error ? error.message : "Erro desconhecido. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePixPayment = async () => {
    if (!plan) {
      console.error('[PIX] Erro: Plano não selecionado para PIX');
      toast({
        title: "Erro",
        description: "Plano não selecionado",
        variant: "destructive",
      });
      return;
    }

    if (!userEmail) {
      console.error('[PIX] Erro: Email do usuário não encontrado para PIX');
      toast({
        title: "Erro",
        description: "Email do usuário não encontrado",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      console.log('[PIX] Iniciando pagamento PIX para:', { planId: plan.id, userEmail });
      console.log('[PIX] URL base:', window.location.origin);
      
      // Criar pagamento PIX direto
      const response = await fetch('/api/payments/create-pix', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          planId: plan.id,
          userEmail: userEmail,
        }),
      });

      console.log('[PIX] Resposta da API PIX:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[PIX] Erro na resposta da API PIX:', errorText);
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('[PIX] Dados PIX retornados:', data);

      // Redirecionar para página de PIX com QR Code
      if (data.qrCode && data.paymentId) {
        const pixUrl = `/checkout-result/pix?code=${encodeURIComponent(data.qrCode)}&id=${data.paymentId}`;
        console.log('[PIX] Redirecionando para PIX:', pixUrl);
        
        // Usar router.push do Next.js em vez de window.location.href
        try {
          router.push(pixUrl);
        } catch (routerError) {
          console.error('[PIX] Erro no router.push, usando window.location:', routerError);
          window.location.href = pixUrl;
        }
      } else {
        console.error('[PIX] QR Code ou paymentId não encontrado na resposta:', data);
        throw new Error('QR Code não foi gerado corretamente');
      }
      
    } catch (error) {
      console.error('[PIX] Erro completo no PIX:', error);
      
      // Log adicional para debug em produção
      if (error instanceof Error) {
        console.error('[PIX] Stack trace:', error.stack);
      }
      
      toast({
        title: "Erro no PIX",
        description: error instanceof Error ? error.message : "Erro desconhecido. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Carregando checkout...</h2>
          <p className="text-gray-600">Preparando seu pagamento</p>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
            <Crown className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Plano não encontrado</h2>
          <p className="text-gray-600 mb-4">O plano selecionado não existe ou não está mais disponível.</p>
          <Button onClick={() => router.push('/plans')}>
            Voltar aos Planos
          </Button>
        </div>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-yellow-100 flex items-center justify-center">
            <Crown className="h-8 w-8 text-yellow-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Email não encontrado</h2>
          <p className="text-gray-600 mb-4">É necessário criar uma conta antes de fazer o pagamento.</p>
          <Button onClick={() => router.push('/auth/signup')}>
            Criar Conta
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-blue-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            <Check className="w-4 h-4" />
            Conta Criada com Sucesso
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Finalize seu Pagamento
          </h1>
          <p className="text-lg text-gray-600">
            {isTrial
              ? 'Cadastre seu cartão para começar. A cobrança só ocorrerá após 7 dias de teste gratuito.'
              : 'Complete o pagamento para ativar sua licença e ter acesso completo ao sistema'
            }
          </p>

          {/* Aviso especial para Trial */}
          {isTrial && (
            <div className="max-w-xl mx-auto bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-emerald-900 mb-1">🎁 7 Dias Grátis Garantidos!</h3>
                  <p className="text-sm text-emerald-800">
                    Você tem <strong>7 dias gratuitos</strong> para testar. Só cobraremos após esse período.
                    Cancele quando quiser, sem compromisso!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Plano Selecionado */}
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-blue-800">
                  {plan.displayName}
                </CardTitle>
                <CardDescription className="text-blue-600">
                  {plan.durationDays} dias de acesso completo
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Preço */}
            <div className="bg-white/50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-blue-800">Valor Total</span>
                <span className="text-3xl font-bold text-blue-700">
                  R$ {plan.price.toFixed(2)}
                </span>
              </div>
              <div className="text-sm text-blue-600 mt-1">
                R$ {(plan.price / (plan.durationDays / 30)).toFixed(0)}/mês
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <h4 className="font-medium text-blue-800">O que está incluído:</h4>
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>

            {/* Botões de Pagamento */}
            <div className="pt-4 space-y-3">
              {/* Checkout Completo */}
              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Cartão, PIX ou Boleto
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>

              {/* PIX Direto */}
              <Button
                onClick={handlePixPayment}
                disabled={isProcessing}
                variant="outline"
                className="w-full border-2 border-green-500 text-green-700 hover:bg-green-50 transition-all transform hover:scale-105"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Gerando PIX...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    PIX Instantâneo
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>

            {/* Informações de Segurança */}
            <div className="bg-white/50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-700">
                  <div className="font-medium mb-1">Pagamento 100% Seguro</div>
                  <div>Processado pelo Mercado Pago • Dados criptografados • Certificação PCI</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informações Adicionais */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Como funciona após o pagamento?
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <span className="text-green-600 font-bold text-sm">1</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Pagamento Processado</h4>
                <p className="text-gray-600 text-sm">Seu pagamento é processado com segurança pelo Mercado Pago</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 font-bold text-sm">2</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Licença Ativada</h4>
                <p className="text-gray-600 text-sm">Sua licença é ativada automaticamente após a confirmação</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <span className="text-purple-600 font-bold text-sm">3</span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Acesso Liberado</h4>
                <p className="text-gray-600 text-sm">Faça login e tenha acesso completo ao sistema</p>
              </div>
            </div>
          </div>
        </div>

        {/* Voltar */}
        <div className="text-center">
          <Button 
            variant="outline" 
            onClick={() => router.push('/plans')}
            className="gap-2"
          >
            ← Voltar aos Planos
          </Button>
        </div>
      </div>
    </div>
  );
}
