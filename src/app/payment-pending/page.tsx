'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Clock, RefreshCw, CreditCard, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

type PendingPaymentResponse = {
  hasPendingPayment: boolean;
  pendingPayment?: {
    planName: string;
    durationDays: number;
    amount: number;
    notes?: string | null;
    updatedAt: string;
  };
  webhookEvent?: {
    paymentId: string;
    status: string;
    lastSeenAt: string;
  } | null;
};

export default function PaymentPendingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [data, setData] = useState<PendingPaymentResponse | null>(null);
  const [error, setError] = useState('');

  const loadPendingPayment = async () => {
    setError('');
    try {
      const response = await fetch('/api/user/pending-payment', { cache: 'no-store' });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Não foi possível carregar o status do pagamento');
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar pagamento pendente');
    } finally {
      setLoading(false);
      setChecking(false);
    }
  };

  useEffect(() => {
    loadPendingPayment();
  }, []);

  const handleCheckAccess = async () => {
    setChecking(true);
    try {
      const response = await fetch('/api/user/check-access', { cache: 'no-store' });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result?.access) {
        router.replace('/dashboard');
        return;
      }

      await loadPendingPayment();
    } catch {
      setChecking(false);
      setError('Não foi possível verificar o acesso agora. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-8 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">Carregando status do pagamento...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 p-4 flex items-center justify-center">
      <Card className="w-full max-w-xl border-l-4 border-l-yellow-500">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle>Pagamento Em Processamento</CardTitle>
              <CardDescription>
                Seu acesso será liberado automaticamente quando o pagamento for aprovado.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {data?.hasPendingPayment && data.pendingPayment ? (
            <div className="rounded-lg border bg-white p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Plano</span>
                <span className="font-medium">{data.pendingPayment.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Valor</span>
                <span className="font-medium">R$ {data.pendingPayment.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duração</span>
                <span className="font-medium">{data.pendingPayment.durationDays} dias</span>
              </div>
              {data.webhookEvent?.paymentId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Pagamento</span>
                  <span className="font-mono">{data.webhookEvent.paymentId}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
              Nenhum pagamento pendente encontrado. Caso queira, você pode iniciar uma nova tentativa de pagamento.
            </div>
          )}

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5" />
              <div>
                Para PIX e cartão, a confirmação geralmente é rápida. Se já pagou, clique em
                "Verificar acesso" para atualizar.
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button
              onClick={handleCheckAccess}
              disabled={checking}
              className="flex-1 bg-yellow-600 hover:bg-yellow-700"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
              Verificar Acesso
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/license-expired')}
              className="flex-1"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Nova Tentativa
            </Button>

            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
