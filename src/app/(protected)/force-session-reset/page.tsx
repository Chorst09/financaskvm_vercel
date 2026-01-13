'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut, signIn } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle, XCircle, LogOut, LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ForceSessionResetPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [apiResults, setApiResults] = useState<any>({});

  const steps = [
    'Fazendo logout completo',
    'Limpando todos os dados locais',
    'Limpando cache do navegador',
    'Redirecionando para login',
    'Aguardando novo login'
  ];

  const testAPIs = async () => {
    setLoading(true);
    const endpoints = [
      { url: '/api/transactions', name: 'Transações' },
      { url: '/api/bank-accounts', name: 'Contas' },
      { url: '/api/credit-cards', name: 'Cartões' },
      { url: '/api/forecast-items', name: 'Previsões' },
      { url: '/api/vehicles', name: 'Veículos' }
    ];

    const results: any = {};

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint.url);
        const data = await response.json();
        
        results[endpoint.name] = {
          status: response.status,
          success: response.ok,
          count: Array.isArray(data) ? data.length : 0,
          error: response.ok ? null : data.error
        };
      } catch (error) {
        results[endpoint.name] = {
          status: 'ERROR',
          success: false,
          count: 0,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        };
      }
    }

    setApiResults(results);
    setLoading(false);
  };

  const forceCompleteReset = async () => {
    setLoading(true);
    setStep(0);

    try {
      // Passo 1: Logout completo
      setStep(1);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 2: Limpar dados locais
      setStep(2);
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
        
        // Limpar cookies manualmente
        document.cookie.split(";").forEach(function(c) { 
          document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
        });
      }
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 3: Limpar cache
      setStep(3);
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Passo 4: Fazer logout do NextAuth
      setStep(4);
      await signOut({ redirect: false });
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Passo 5: Redirecionar para login
      setStep(5);
      window.location.href = '/auth/signin?callbackUrl=/dashboard';

    } catch (error) {
      console.error('Erro durante reset:', error);
    } finally {
      setLoading(false);
    }
  };

  const forceReloadPage = () => {
    window.location.reload();
  };

  useEffect(() => {
    if (status === 'authenticated') {
      testAPIs();
    }
  }, [status]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Reset Completo de Sessão</h1>
          <p className="text-muted-foreground">
            Força um reset completo da sessão e dados locais
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard')} variant="outline">
          Voltar ao Dashboard
        </Button>
      </div>

      {/* Status da Sessão */}
      <Card>
        <CardHeader>
          <CardTitle>Status da Sessão Atual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant={status === 'authenticated' ? 'default' : 'destructive'}>
                {status}
              </Badge>
            </div>
            {session?.user && (
              <div className="text-sm">
                <p><strong>Email:</strong> {session.user.email}</p>
                <p><strong>Nome:</strong> {session.user.name}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Teste de APIs */}
      <Card>
        <CardHeader>
          <CardTitle>Teste de APIs</CardTitle>
          <CardDescription>Verificar se as APIs estão retornando dados</CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(apiResults).length === 0 ? (
            <div className="flex items-center gap-2">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Testando APIs...</span>
                </>
              ) : (
                <Button onClick={testAPIs}>Testar APIs</Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(apiResults).map(([name, result]: [string, any]) => (
                <div key={name} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-2">
                    {result.success ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span className="font-medium">{name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={result.success ? 'default' : 'destructive'}>
                      {result.success ? `${result.count} itens` : `Erro ${result.status}`}
                    </Badge>
                  </div>
                </div>
              ))}
              
              <Button onClick={testAPIs} variant="outline" className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Testar Novamente
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reset Completo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Reset Completo de Sessão
          </CardTitle>
          <CardDescription>
            Esta ação irá fazer logout, limpar todos os dados locais e forçar um novo login
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progresso */}
          <div className="space-y-2">
            {steps.map((stepText, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                  step > index ? 'bg-green-500 text-white' :
                  step === index + 1 ? 'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {step > index ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`${
                  step > index ? 'text-green-600 font-medium' :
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

          {/* Botões */}
          <div className="space-y-2">
            <Button 
              onClick={forceCompleteReset} 
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Executando Reset...
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Executar Reset Completo
                </>
              )}
            </Button>
            
            <Button 
              onClick={forceReloadPage} 
              variant="outline"
              className="w-full"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Apenas Recarregar Página
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle>Instruções</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1. Teste de APIs:</strong> Verifica se os dados estão sendo retornados</p>
            <p><strong>2. Reset Completo:</strong> Limpa tudo e força novo login</p>
            <p><strong>3. Após Reset:</strong> Faça login novamente e verifique se os dados aparecem</p>
            <p><strong>4. Se não funcionar:</strong> Tente em modo incógnito</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}