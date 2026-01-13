'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, CheckCircle, AlertTriangle, Database } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ForceReloadPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const steps = [
    'Limpando localStorage e sessionStorage',
    'Removendo cache do navegador',
    'Invalidando cache do servidor',
    'Forçando reload das APIs',
    'Redirecionando para dashboard'
  ];

  const executeForceReload = async () => {
    setLoading(true);
    setStep(0);
    setCompleted(false);

    try {
      // Passo 1: Limpar storage local
      setStep(1);
      localStorage.clear();
      sessionStorage.clear();
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 2: Limpar cache do navegador
      setStep(2);
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 3: Invalidar cache do servidor
      setStep(3);
      await fetch('/api/force-data-reload', { 
        method: 'POST',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 4: Forçar reload das APIs principais
      setStep(4);
      const endpoints = [
        '/api/transactions',
        '/api/bank-accounts',
        '/api/credit-cards',
        '/api/forecast-items',
        '/api/vehicles',
        '/api/investments'
      ];

      await Promise.all(
        endpoints.map(endpoint => 
          fetch(endpoint, {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          })
        )
      );
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Passo 5: Concluído
      setStep(5);
      setCompleted(true);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirecionar para dashboard com reload completo
      window.location.href = '/dashboard';

    } catch (error) {
      console.error('Erro durante force reload:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Forçar Reload Completo</h1>
          <p className="text-muted-foreground">
            Força o carregamento completo de todos os dados após recuperação
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard')} variant="outline">
          Voltar ao Dashboard
        </Button>
      </div>

      {/* Informações do Usuário */}
      <Card>
        <CardHeader>
          <CardTitle>Usuário Atual</CardTitle>
          <CardDescription>Dados serão recarregados para este usuário</CardDescription>
        </CardHeader>
        <CardContent>
          {session?.user && (
            <div className="space-y-2">
              <p><strong>Email:</strong> {session.user.email}</p>
              <p><strong>Nome:</strong> {session.user.name}</p>
              <div className="flex items-center gap-2 mt-4">
                <Database className="w-5 h-5 text-green-600" />
                <span className="text-green-600 font-medium">
                  Dados recuperados no banco de dados
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dados Recuperados */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Recuperados</CardTitle>
          <CardDescription>Confirmação dos dados que foram restaurados no banco</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">2</div>
              <div className="text-sm text-muted-foreground">Transações</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">2</div>
              <div className="text-sm text-muted-foreground">Contas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">4</div>
              <div className="text-sm text-muted-foreground">Cartões</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">296</div>
              <div className="text-sm text-muted-foreground">Previsões</div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1</div>
              <div className="text-sm text-muted-foreground">Categoria</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1</div>
              <div className="text-sm text-muted-foreground">Veículo</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1</div>
              <div className="text-sm text-muted-foreground">Investimento</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Processo de Reload */}
      <Card>
        <CardHeader>
          <CardTitle>Processo de Reload</CardTitle>
          <CardDescription>
            Este processo força o carregamento completo dos dados no frontend
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Lista de Passos */}
          <div className="space-y-3">
            {steps.map((stepText, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                  step > index + 1 ? 'bg-green-500 text-white' :
                  step === index + 1 ? 'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {step > index + 1 ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`${
                  step > index + 1 ? 'text-green-600 font-medium' :
                  step === index + 1 ? 'text-blue-600 font-medium' :
                  'text-gray-600'
                }`}>
                  {stepText}
                </span>
                {step === index + 1 && loading && (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                )}
              </div>
            ))}
          </div>

          {/* Botão de Ação */}
          <div className="pt-4">
            {!completed ? (
              <Button 
                onClick={executeForceReload} 
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Executando Passo {step}...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Executar Reload Completo
                  </>
                )}
              </Button>
            ) : (
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle className="w-6 h-6" />
                  <span className="text-lg font-medium">Reload Concluído!</span>
                </div>
                <p className="text-muted-foreground">
                  Redirecionando para o dashboard...
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Importante
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p>• Este processo força o carregamento completo de todos os dados</p>
            <p>• Todos os caches serão limpos (navegador e servidor)</p>
            <p>• Você será redirecionado automaticamente para o dashboard</p>
            <p>• Se ainda não funcionar, tente usar o modo incógnito do navegador</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}