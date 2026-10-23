'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

/**
 * Página de retorno após o usuário cadastrar o cartão para o trial.
 * O status real da subscription é confirmado via webhook pelo Mercado Pago.
 */
function SubscriptionResultContent() {
  const router      = useRouter();
  const searchParams = useSearchParams();
  const status      = searchParams.get('status') ?? 'authorized';
  const [countdown, setCountdown] = useState(8);

  const isSuccess  = status === 'authorized' || status === 'pending';
  const isCancelled = status === 'cancelled';

  useEffect(() => {
    if (!isSuccess) return;
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(t);
          router.push('/auth/signin?message=Conta%20criada%20com%20sucesso!%20Fa%C3%A7a%20login%20para%20come%C3%A7ar%20seu%20trial.');
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isSuccess, router]);

  if (isCancelled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 text-white">
          <CardHeader className="text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <CardTitle className="text-2xl">Cadastro cancelado</CardTitle>
            <CardDescription className="text-blue-100">
              Você cancelou o cadastro do cartão. O trial gratuito não foi ativado.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button onClick={() => router.push('/plans')} className="w-full bg-blue-600 hover:bg-blue-700">
              Tentar novamente
            </Button>
            <Button variant="outline" onClick={() => router.push('/')} className="w-full border-white/30 text-white hover:bg-white/10">
              Voltar ao início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <Card className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 text-white">
        <CardHeader className="text-center">
          {status === 'authorized' ? (
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
          ) : (
            <Clock className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          )}
          <CardTitle className="text-2xl">
            {status === 'authorized' ? 'Trial ativado!' : 'Cadastro em processamento'}
          </CardTitle>
          <CardDescription className="text-blue-100 text-base mt-2">
            {status === 'authorized'
              ? 'Seu cartão foi cadastrado com sucesso. Você tem 7 dias de acesso gratuito. A cobrança só ocorrerá após o período de trial.'
              : 'Seu cadastro está sendo processado. Você receberá um email de confirmação em breve.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white/10 rounded-xl p-4 border border-white/20 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-blue-100">Período gratuito:</span>
              <span className="font-semibold">7 dias</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Cobrança após trial:</span>
              <span className="font-semibold">Automática via cartão</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Cancelamento:</span>
              <span className="font-semibold">A qualquer momento</span>
            </div>
          </div>

          <div className="text-center text-blue-100 text-sm flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Redirecionando para o login em {countdown}s...
          </div>

          <Button
            onClick={() => router.push('/auth/signin')}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            Fazer login agora
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubscriptionResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="text-center text-white">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4" />
          <p>Carregando...</p>
        </div>
      </div>
    }>
      <SubscriptionResultContent />
    </Suspense>
  );
}
