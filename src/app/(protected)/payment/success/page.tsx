'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2, CreditCard } from 'lucide-react';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentInfo, setPaymentInfo] = useState<any>(null);

  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const externalReference = searchParams.get('external_reference');

  useEffect(() => {
    // Simular verificação do pagamento
    const timer = setTimeout(() => {
      setPaymentInfo({
        id: paymentId,
        status: status,
        external_reference: externalReference,
      });
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [paymentId, status, externalReference]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Processando pagamento...</h2>
            <p className="text-muted-foreground text-center">
              Aguarde enquanto confirmamos seu pagamento
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-green-500">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-green-800 dark:text-green-200">
            Pagamento Aprovado!
          </CardTitle>
          <CardDescription className="text-green-600 dark:text-green-400">
            Sua licença foi ativada com sucesso
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="bg-green-100/50 dark:bg-green-900/30 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-800 dark:text-green-200">
                Detalhes do Pagamento
              </span>
            </div>
            
            {paymentId && (
              <div className="text-xs text-green-700 dark:text-green-300">
                <strong>ID:</strong> {paymentId}
              </div>
            )}
            
            {externalReference && (
              <div className="text-xs text-green-700 dark:text-green-300">
                <strong>Referência:</strong> {externalReference}
              </div>
            )}
          </div>

          <div className="text-center space-y-3">
            <p className="text-sm text-green-700 dark:text-green-300">
              ✅ Licença ativada automaticamente<br />
              ✅ Acesso liberado a todas as funcionalidades<br />
              ✅ Email de confirmação enviado
            </p>
            
            <div className="flex flex-col gap-2">
              <Button 
                onClick={() => router.push('/dashboard')}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Ir para o Dashboard
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => router.push('/admin/licenses')}
                className="w-full border-green-300 text-green-700 hover:bg-green-50"
              >
                Ver Minhas Licenças
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentSuccessLoading() {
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

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}