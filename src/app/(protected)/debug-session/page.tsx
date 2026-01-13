'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function DebugSessionPage() {
  const { data: session, status } = useSession();
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [apiTests, setApiTests] = useState<any>({});

  const fetchDebugInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/debug/session-info');
      const data = await response.json();
      setDebugInfo(data);
    } catch (error) {
      setDebugInfo({ error: 'Erro ao buscar informações de debug' });
    } finally {
      setLoading(false);
    }
  };

  const testAPI = async (endpoint: string, name: string) => {
    try {
      const response = await fetch(endpoint);
      const data = await response.json();
      
      setApiTests(prev => ({
        ...prev,
        [name]: {
          status: response.status,
          success: response.ok,
          data: data,
          count: Array.isArray(data) ? data.length : (data.length || 'N/A')
        }
      }));
    } catch (error) {
      setApiTests(prev => ({
        ...prev,
        [name]: {
          status: 'ERROR',
          success: false,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        }
      }));
    }
  };

  const runAllTests = async () => {
    const endpoints = [
      { url: '/api/transactions', name: 'Transações' },
      { url: '/api/bank-accounts', name: 'Contas Bancárias' },
      { url: '/api/credit-cards', name: 'Cartões de Crédito' },
      { url: '/api/forecast-items', name: 'Previsões' },
      { url: '/api/categories', name: 'Categorias' },
      { url: '/api/vehicles', name: 'Veículos' },
      { url: '/api/investments', name: 'Investimentos' }
    ];

    setApiTests({});
    
    for (const endpoint of endpoints) {
      await testAPI(endpoint.url, endpoint.name);
    }
  };

  const forceRefresh = async () => {
    try {
      await fetch('/api/debug/force-refresh', { method: 'POST' });
      // Forçar reload completo da página
      window.location.reload();
    } catch (error) {
      console.error('Erro ao forçar refresh:', error);
    }
  };

  useEffect(() => {
    fetchDebugInfo();
  }, []);

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : (
      <XCircle className="w-4 h-4 text-red-500" />
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Debug de Sessão</h1>
          <p className="text-muted-foreground">Diagnóstico completo da sessão e dados do usuário</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchDebugInfo} disabled={loading}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button onClick={runAllTests} variant="outline">
            <AlertTriangle className="w-4 h-4 mr-2" />
            Testar APIs
          </Button>
          <Button onClick={forceRefresh} variant="destructive">
            <RefreshCw className="w-4 h-4 mr-2" />
            Forçar Refresh
          </Button>
        </div>
      </div>

      {/* Informações da Sessão Frontend */}
      <Card>
        <CardHeader>
          <CardTitle>Sessão Frontend (NextAuth)</CardTitle>
          <CardDescription>Informações da sessão no lado do cliente</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant={status === 'authenticated' ? 'default' : 'destructive'}>
                Status: {status}
              </Badge>
            </div>
            {session?.user && (
              <div className="space-y-1 text-sm">
                <p><strong>Email:</strong> {session.user.email}</p>
                <p><strong>Nome:</strong> {session.user.name}</p>
                <p><strong>ID:</strong> {(session.user as any).id}</p>
                <p><strong>Role:</strong> {(session.user as any).role}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Informações da Sessão Backend */}
      <Card>
        <CardHeader>
          <CardTitle>Sessão Backend (API)</CardTitle>
          <CardDescription>Informações da sessão no servidor</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Carregando...</span>
            </div>
          ) : debugInfo ? (
            <div className="space-y-4">
              {debugInfo.error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  <strong>Erro:</strong> {debugInfo.error}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Sessão</h4>
                      <div className="space-y-1 text-sm">
                        <p>✅ Sessão ativa: {debugInfo.session?.hasSession ? 'Sim' : 'Não'}</p>
                        <p>✅ Usuário na sessão: {debugInfo.session?.hasUser ? 'Sim' : 'Não'}</p>
                        <p>✅ User ID: {debugInfo.session?.userId}</p>
                        <p>✅ Email: {debugInfo.session?.email}</p>
                        <p>✅ Role: {debugInfo.session?.role}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Usuário no Banco</h4>
                      {debugInfo.userInDatabase ? (
                        <div className="space-y-1 text-sm">
                          <p>✅ Existe no banco: Sim</p>
                          <p>✅ Status: {debugInfo.userInDatabase.status}</p>
                          <p>✅ Licença: {debugInfo.userInDatabase.licenseStatus}</p>
                          <p>✅ Criado: {new Date(debugInfo.userInDatabase.createdAt).toLocaleDateString()}</p>
                        </div>
                      ) : (
                        <p className="text-red-600">❌ Usuário não encontrado no banco</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Contagem de Dados</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>Transações: <Badge>{debugInfo.dataCounts?.transactions || 0}</Badge></div>
                      <div>Contas: <Badge>{debugInfo.dataCounts?.bankAccounts || 0}</Badge></div>
                      <div>Cartões: <Badge>{debugInfo.dataCounts?.creditCards || 0}</Badge></div>
                      <div>Previsões: <Badge>{debugInfo.dataCounts?.forecastItems || 0}</Badge></div>
                      <div>Categorias: <Badge>{debugInfo.dataCounts?.categories || 0}</Badge></div>
                      <div>Veículos: <Badge>{debugInfo.dataCounts?.vehicles || 0}</Badge></div>
                      <div>Investimentos: <Badge>{debugInfo.dataCounts?.investments || 0}</Badge></div>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Testes de API */}
      <Card>
        <CardHeader>
          <CardTitle>Testes de API</CardTitle>
          <CardDescription>Verificar se as APIs estão retornando dados</CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(apiTests).length === 0 ? (
            <p className="text-muted-foreground">Clique em "Testar APIs" para executar os testes</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(apiTests).map(([name, test]: [string, any]) => (
                <div key={name} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(test.success)}
                    <span className="font-medium">{name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={test.success ? 'default' : 'destructive'}>
                      Status: {test.status}
                    </Badge>
                    {test.success && (
                      <Badge variant="outline">
                        Itens: {test.count}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dados Brutos */}
      {debugInfo && (
        <Card>
          <CardHeader>
            <CardTitle>Dados Brutos (JSON)</CardTitle>
            <CardDescription>Informações técnicas completas</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded text-xs overflow-auto max-h-96">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}