'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, FileText, ArrowLeft } from 'lucide-react';

function PaymentPendingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paymentId = searchParams.get('payment_id');
  const paymentType = searchParams.get('payment_type_id');

  const getPendingMessage = (paymentType: string | null) => {
    if (paymentType === 'ticket') {
      return {
        title: 'Aguardando Pagamento do Boleto',
        description: 'Seu boleto foi gerado com sucesso',
        instructions: [
          'Pague o boleto até a data de vencimento',
          'O pagamento pode levar até 3 dias úteis para ser processado',
          'Você receberá um email quando o pagamento for confirmado',
          'Sua licença será ativada automaticamente após a confirmação'
        ]
      };
    }
    
    if (paymentType === 'pix') {
      return {
        title: 'Aguardando Pagamento PIX',
        description: 'Seu código PIX foi gerado',
        instructions: [
          'Escaneie o QR Code ou copie o código PIX',
          'Faça o pagamento pelo seu banco ou app',
          'O pagamento é processado instantaneamente',
          'Sua licença será ativada em alguns minutos'
        ]
      };
    }

    return {
      title: 'Pagamento em Análise',
      description: 'Seu pagamento está sendo processado',
      instructions: [
        'Aguarde a confirmação do pagamento',
        'Você receberá um email com o resultado',
        'O processo pode levar alguns minutos',
        'Sua licença será ativada automaticamente'
      ]
    };
  };

  const pendingInfo = getPendingMessage(paymentType);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-yellow-500">
              <Clock className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">
            {pendingInfo.title}
          </CardTitle>
          <CardDescription className="text-yellow-600 dark:text-yellow-400">
            {pendingInfo.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="bg-yellow-100/50 dark:bg-yellow-900/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Próximos Passos
              </span>
            </div>
            
            <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
              {pendingInfo.instructions.map((instruction, index) => (
                <li key={index}>• {instruction}</li>
              ))}
            </ul>
          </div>

          {paymentId && (
            <div className="bg-yellow-100/30 dark:bg-yellow-900/20 rounded-lg p-3">
              <div className="text-xs text-yellow-700 dark:text-yellow-300">
                <strong>ID do Pagamento:</strong> {paymentId}
              </div>
              {paymentType && (
                <div className="text-xs text-yellow-700 dark:text-yellow-300">
                  <strong>Método:</strong> {paymentType === 'ticket' ? 'Boleto' : paymentType === 'pix' ? 'PIX' : 'Cartão'}
                </div>
              )}
            </div>
          )}
          
          <div className="flex flex-col gap-2">
            <Button 
              onClick={() => router.push('/admin/licenses')}
              className="w-full bg-yellow-600 hover:bg-yellow-700"
            >
              Acompanhar Status
            </Button>
            
            <Button 
              variant="outline" 
              onClick={() => router.push('/dashboard')}
              className="w-full border-yellow-300 text-yellow-700 hover:bg-yellow-50"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentPendingLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentPendingPage() {
  return (
    <Suspense fallback={<PaymentPendingLoading />}>
      <PaymentPendingContent />
    </Suspense>
  );
}