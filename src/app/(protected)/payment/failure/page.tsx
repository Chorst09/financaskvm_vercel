'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle, RefreshCw, ArrowLeft } from 'lucide-react';

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const statusDetail = searchParams.get('status_detail');

  const getErrorMessage = (status: string | null, statusDetail: string | null) => {
    if (statusDetail === 'cc_rejected_insufficient_amount') {
      return 'Saldo insuficiente no cartão';
    }
    if (statusDetail === 'cc_rejected_bad_filled_security_code') {
      return 'Código de segurança inválido';
    }
    if (statusDetail === 'cc_rejected_bad_filled_date') {
      return 'Data de vencimento inválida';
    }
    if (statusDetail === 'cc_rejected_bad_filled_other') {
      return 'Dados do cartão incorretos';
    }
    if (status === 'rejected') {
      return 'Pagamento rejeitado pelo banco';
    }
    return 'Não foi possível processar o pagamento';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-red-500">
              <XCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-red-800 dark:text-red-200">
            Pagamento Não Aprovado
          </CardTitle>
          <CardDescription className="text-red-600 dark:text-red-400">
            {getErrorMessage(status, statusDetail)}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="bg-red-100/50 dark:bg-red-900/30 rounded-lg p-4 space-y-2">
            <div className="text-sm text-red-800 dark:text-red-200">
              <strong>O que fazer agora:</strong>
            </div>
            
            <ul className="text-xs text-red-700 dark:text-red-300 space-y-1">
              <li>• Verifique os dados do cartão</li>
              <li>• Confirme se há saldo disponível</li>
              <li>• Tente outro método de pagamento</li>
              <li>• Entre em contato com seu banco</li>
            </ul>
          </div>

          {paymentId && (
            <div className="bg-red-100/30 dark:bg-red-900/20 rounded-lg p-3">
              <div className="text-xs text-red-700 dark:text-red-300">
                <strong>ID do Pagamento:</strong> {paymentId}
              </div>
              {statusDetail && (
                <div className="text-xs text-red-700 dark:text-red-300">
                  <strong>Código:</strong> {statusDetail}
                </div>
              )}
            </div>
          )}
          
          <div className="flex flex-col gap-2">
            <Button 
              onClick={() => router.push('/admin/plans')}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Tentar Novamente
            </Button>
            
            <Button 
              variant="outline" 
              onClick={() => router.push('/dashboard')}
              className="w-full border-red-300 text-red-700 hover:bg-red-50"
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

function PaymentFailureLoading() {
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

export default function PaymentFailurePage() {
  return (
    <Suspense fallback={<PaymentFailureLoading />}>
      <PaymentFailureContent />
    </Suspense>
  );
}