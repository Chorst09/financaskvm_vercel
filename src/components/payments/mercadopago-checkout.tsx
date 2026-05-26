'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, CreditCard, Smartphone, FileText, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { LicensePlan } from '@/lib/types';

interface MercadoPagoCheckoutProps {
  plan: LicensePlan;
  onSuccess?: () => void;
  autoStart?: boolean;
}

export function MercadoPagoCheckout({ plan, onSuccess, autoStart = false }: MercadoPagoCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'preference' | 'pix'>('preference');
  const { toast } = useToast();
  const hasAutoStarted = useRef(false);

  // Auto-iniciar checkout se autoStart for true
  useEffect(() => {
    if (autoStart && !hasAutoStarted.current && !isLoading) {
      hasAutoStarted.current = true;
      // Aguardar um pouco para garantir que o componente foi montado
      const timer = setTimeout(() => {
        handlePayment('preference');
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [autoStart]);

  const handlePayment = async (method: 'preference' | 'pix') => {
    setPaymentMethod(method);
    setIsLoading(true);
    
    try {
      if (method === 'preference') {
        // Checkout completo (cartão, PIX, boleto)
        const response = await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            planId: plan.id,
            paymentType: 'preference'
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erro ao criar pagamento');
        }

        // Redirecionar para o checkout do Mercado Pago na mesma página
        window.location.href = data.isSandbox && data.sandboxInitPoint ? data.sandboxInitPoint : data.initPoint;
        
        toast({
          title: "Redirecionando...",
          description: "Redirecionando para o Mercado Pago...",
        });

      } else if (method === 'pix') {
        // PIX direto
        const response = await fetch('/api/payments/create-pix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId: plan.id }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erro ao criar PIX');
        }

        // Mostrar QR Code do PIX
        if (data.qrCode) {
          // Redirecionar para página de PIX na mesma aba
          window.location.href = `/payment/pix?code=${encodeURIComponent(data.qrCode)}&id=${data.paymentId}`;
        }

        toast({
          title: "PIX Gerado!",
          description: "Escaneie o QR Code para pagar",
        });
      }

      onSuccess?.();

    } catch (error) {
      console.error('Erro no pagamento:', error);
      toast({
        title: "Erro no pagamento",
        description: error instanceof Error ? error.message : "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <div className="p-2 rounded-full bg-blue-500">
            <CreditCard className="h-5 w-5 text-white" />
          </div>
          <CardTitle className="text-blue-800 dark:text-blue-200">
            {plan.displayName}
          </CardTitle>
        </div>
        <CardDescription className="text-blue-600 dark:text-blue-400">
          Escolha a forma de pagamento
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Informações do Plano */}
        <div className="bg-blue-100/50 dark:bg-blue-900/30 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-blue-800 dark:text-blue-200">
              Valor Total
            </span>
            <span className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              R$ {plan.price.toFixed(2)}
            </span>
          </div>
          <div className="text-sm text-blue-600 dark:text-blue-400">
            Duração: {plan.durationDays} dias
          </div>
        </div>

        {/* Opções de Pagamento */}
        <div className="space-y-3">
          <h4 className="font-medium text-blue-800 dark:text-blue-200">
            Formas de Pagamento
          </h4>

          {/* Checkout Completo */}
          <Button
            onClick={() => handlePayment('preference')}
            disabled={isLoading}
            className="w-full justify-start bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            {isLoading && paymentMethod === 'preference' ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <CreditCard className="mr-2 h-5 w-5" />
            )}
            <div className="flex-1 text-left">
              <div className="font-medium">Cartão, PIX ou Boleto</div>
              <div className="text-xs opacity-90">
                Parcelamento até 12x • Todas as opções
              </div>
            </div>
            <ExternalLink className="h-4 w-4 ml-2" />
          </Button>

          {/* PIX Direto */}
          <Button
            onClick={() => handlePayment('pix')}
            disabled={isLoading}
            variant="outline"
            className="w-full justify-start border-blue-300 text-blue-700 hover:bg-blue-50"
            size="lg"
          >
            {isLoading && paymentMethod === 'pix' ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Smartphone className="mr-2 h-5 w-5" />
            )}
            <div className="flex-1 text-left">
              <div className="font-medium">PIX Instantâneo</div>
              <div className="text-xs opacity-75">
                Pagamento imediato • QR Code
              </div>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Instantâneo
            </Badge>
          </Button>
        </div>

        {/* Informações de Segurança */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-700">
          <div className="flex items-start gap-2">
            <div className="p-1 bg-blue-500 rounded-full mt-0.5">
              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="text-xs text-blue-700 dark:text-blue-300">
              <div className="font-medium mb-1">Pagamento 100% Seguro</div>
              <div>Processado pelo Mercado Pago • Dados criptografados • Certificação PCI</div>
            </div>
          </div>
        </div>

        {/* Indicador de Auto-Start */}
        {autoStart && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-3 mt-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium text-green-700">Iniciando checkout automaticamente...</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
