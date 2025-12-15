'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle, RefreshCw, ArrowLeft, CreditCard } from 'lucide-react';

export default function PaymentFailurePage() {
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<any>(null);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Failure Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center shadow-lg">
            <XCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Pagamento Não Aprovado
          </h1>
          <p className="text-lg text-gray-600">
            Houve um problema com seu pagamento
          </p>
        </div>

        {/* Failure Card */}
        <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-red-800">
                  Pagamento Rejeitado
                </CardTitle>
                <CardDescription className="text-red-600">
                  Sua transação não foi processada
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Payment Info */}
            {paymentInfo?.paymentId && (
              <div className="bg-white/50 rounded-lg p-4">
                <h4 className="font-medium text-red-800 mb-2">Informações da Transação</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID da Transação:</span>
                    <span className="font-mono text-gray-900">{paymentInfo.paymentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold text-red-600">Rejeitado</span>
                  </div>
                </div>
              </div>
            )}

            {/* Possible Reasons */}
            <div className="space-y-4">
              <h4 className="font-medium text-red-800">Possíveis Motivos:</h4>
              
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-start gap-2">
                  <span className="text-red-500">•</span>
                  <span>Dados do cartão incorretos ou inválidos</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">•</span>
                  <span>Limite insuficiente no cartão</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">•</span>
                  <span>Cartão bloqueado ou vencido</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500">•</span>
                  <span>Problema temporário com o processador</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={() => router.back()}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Tentar Novamente
              </Button>
              
              <Link href="/plans" className="flex-1">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar aos Planos
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Precisa de Ajuda?
          </h3>
          <p className="text-gray-600 mb-4">
            Se o problema persistir, entre em contato conosco
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" size="sm">
              Suporte
            </Button>
            <Button variant="outline" size="sm">
              <CreditCard className="w-4 h-4 mr-2" />
              Outras Formas de Pagamento
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}