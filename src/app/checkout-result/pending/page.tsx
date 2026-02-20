'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Mail, RefreshCw, ArrowLeft, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function PaymentPendingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [paymentInfo, setPaymentInfo] = useState<any>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    // Capturar informações do pagamento da URL
    const urlParams = new URLSearchParams(window.location.search);
    const paymentId = urlParams.get('payment_id');
    const status = urlParams.get('status');
    const externalReference = urlParams.get('external_reference');

    setPaymentInfo({
      paymentId,
      status,
      externalReference,
    });
  }, []);

  useEffect(() => {
    if (!paymentInfo?.paymentId) {
      return;
    }

    const interval = setInterval(() => {
      checkPaymentStatus(false);
    }, 15000);

    return () => clearInterval(interval);
  }, [paymentInfo?.paymentId]);

  const checkPaymentStatus = async (showToast: boolean) => {
    if (!paymentInfo?.paymentId) {
      return;
    }

    setCheckingStatus(true);
    try {
      const response = await fetch(`/api/payments/status/${paymentInfo.paymentId}`, {
        cache: 'no-store',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível consultar o pagamento');
      }

      if (data.isApproved) {
        router.replace(`/checkout-result/success?payment_id=${encodeURIComponent(paymentInfo.paymentId)}&status=approved`);
        return;
      }

      if (data.isRejected) {
        router.replace(`/checkout-result/failure?payment_id=${encodeURIComponent(paymentInfo.paymentId)}&status=${encodeURIComponent(data.status || 'rejected')}`);
        return;
      }

      if (showToast) {
        toast({
          title: 'Pagamento ainda pendente',
          description: 'Assim que for aprovado, sua licença será ativada automaticamente.',
        });
      }
    } catch (error) {
      if (showToast) {
        toast({
          title: "Erro",
          description: error instanceof Error ? error.message : "Não foi possível verificar o pagamento",
          variant: "destructive",
        });
      }
    } finally {
      setCheckingStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Pending Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg">
            <Clock className="w-10 h-10 text-white animate-pulse" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Pagamento Pendente
          </h1>
          <p className="text-lg text-gray-600">
            Seu pagamento está sendo processado
          </p>
        </div>

        {/* Pending Card */}
        <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-yellow-800">
                  Aguardando Confirmação
                </CardTitle>
                <CardDescription className="text-yellow-600">
                  Sua transação está em análise
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Payment Info */}
            {paymentInfo?.paymentId && (
              <div className="bg-white/50 rounded-lg p-4">
                <h4 className="font-medium text-yellow-800 mb-2">Informações da Transação</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID da Transação:</span>
                    <span className="font-mono text-gray-900">{paymentInfo.paymentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold text-yellow-600">Pendente</span>
                  </div>
                </div>
              </div>
            )}

            {/* Status Info */}
            <div className="space-y-4">
              <h4 className="font-medium text-yellow-800">O que acontece agora?</h4>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-yellow-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Processamento</h5>
                    <p className="text-gray-600 text-sm">Seu pagamento está sendo verificado pelo Mercado Pago</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Notificação</h5>
                    <p className="text-gray-600 text-sm">Você receberá um email quando o pagamento for confirmado</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Ativação</h5>
                    <p className="text-gray-600 text-sm">Sua licença será ativada automaticamente após a aprovação</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Important Note */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium text-amber-800 mb-1">Importante</div>
                  <div className="text-amber-700">
                    Para pagamentos via boleto, a confirmação pode levar até 2 dias úteis. 
                    Para PIX e cartão, geralmente é instantâneo.
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={() => checkPaymentStatus(true)}
                disabled={checkingStatus}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${checkingStatus ? 'animate-spin' : ''}`} />
                Verificar Status
              </Button>
              
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Início
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Acompanhe seu Pagamento
          </h3>
          <p className="text-gray-600 mb-4">
            Você pode verificar o status do seu pagamento no Mercado Pago
          </p>
          <Button variant="outline" size="sm">
            Acessar Mercado Pago
          </Button>
        </div>
      </div>
    </div>
  );
}
