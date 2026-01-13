'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle, XCircle, Database, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RecoverDataPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [step, setStep] = useState(1);

  const clearAllCaches = async () => {
    setLoading(true);
    setStep(1);
    
    try {
      // Passo 1: Limpar localStorage e sessionStorage
      localStorage.clear();
      sessionStorage.clear();
      
      setStep(2);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Passo 2: Limpar cache do navegador
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }
      
      setStep(3);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Passo 3: Forçar refresh das APIs
      await fetch('/api/debug/force-refresh', { method: 'POST' });
      
      setStep(4);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Passo 4: Verificar dados
      const response = await fetch('/api/debug/session-info');
      const data = await response.json();
      
      setResults(data);
      setStep(5);
      
    } catch (error) {
      console.error('Erro na recuperação:', error);
      setResults({ error: 'Erro durante a recuperação de dados' });
    } finally {
      setLoading(false);
    }
  };

  const forcePageReload = () => {
    window.location.href = '/dashboard';
  };

  const testDataAccess = async () => {
    setLoading(true);
    try {
      const endpoints = [
        '/api/transactions',
        '/api/bank-accounts', 
        '/api/credit-cards',
        '/api/forecast-items',
        '/api/vehicles',
        '/api/categories',
        '/api/investments'
      ];
      
      const tests = await Promise.all(
        endpoints.map(async (endpoint) => {
          try {
            const response = await fetch(endpoint);
            const data = await response.json();
            return {
              endpoint,
              success: response.ok,
              count: Array.isArray(data) ? data.length : 0,
              data: Array.isArray(data) ? data.slice(0, 2) : null
            };
          } catch (error) {
            return {
              endpoint,
              success: false,
              error: error instanceof Error ? error.message : 'Erro desconhecido'
            };
          }
        })
      );
      
      setResults({ tests });
    } catch (error) {
      setResults({ error: 'Erro ao testar acesso aos dados' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Recuperação de Dados</h1>
          <p className="text-muted-foreground">
            Ferramenta para resolver problemas de exibição de dados após mudança de senha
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
          <CardDescription>Informações da sessão ativa</CardDescription>
        </CardHeader>
        <CardContent>
          {session?.user && (
            <div className="space-y-2">
              <p><strong>Email:</strong> {session.user.email}</p>
              <p><strong>Nome:</strong> {session.user.name}</p>
              <p><strong>ID:</strong> {(session.user as any).id}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ações de Recuperação */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Limpeza Completa de Cache
            </CardTitle>
            <CardDescription>
              Remove todos os dados em cache que podem estar causando o problema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-sm">Limpar localStorage/sessionStorage</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-sm">Limpar cache do navegador</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 3 ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-sm">Forçar refresh das APIs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 4 ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-sm">Verificar dados</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 5 ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-sm">Concluído</span>
              </div>
            </div>
            
            <Button 
              onClick={clearAllCaches} 
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Executando Passo {step}...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Executar Limpeza Completa
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Testar Acesso aos Dados
            </CardTitle>
            <CardDescription>
              Verifica se as APIs estão retornando os dados corretamente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Este teste verifica se seus dados estão acessíveis através das APIs do sistema.
            </p>
            
            <Button 
              onClick={testDataAccess} 
              disabled={loading}
              variant="outline"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testando...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  Testar Acesso aos Dados
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Resultados */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados</CardTitle>
            <CardDescription>Informações sobre o estado atual dos dados</CardDescription>
          </CardHeader>
          <CardContent>
            {results.error ? (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                <strong>Erro:</strong> {results.error}
              </div>
            ) : results.tests ? (
              <div className="space-y-4">
                <h4 className="font-medium">Testes de API:</h4>
                {results.tests.map((test: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-2">
                      {test.success ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span>{test.endpoint}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={test.success ? 'default' : 'destructive'}>
                        {test.success ? `${test.count} itens` : 'Erro'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : results.dataCounts ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                  <strong>✅ Dados encontrados no banco!</strong>
                </div>
                
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.transactions}</div>
                    <div className="text-sm text-muted-foreground">Transações</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.bankAccounts}</div>
                    <div className="text-sm text-muted-foreground">Contas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.creditCards}</div>
                    <div className="text-sm text-muted-foreground">Cartões</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.forecastItems}</div>
                    <div className="text-sm text-muted-foreground">Previsões</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.categories || 0}</div>
                    <div className="text-sm text-muted-foreground">Categorias</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.vehicles || 0}</div>
                    <div className="text-sm text-muted-foreground">Veículos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{results.dataCounts.investments || 0}</div>
                    <div className="text-sm text-muted-foreground">Investimentos</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Button onClick={forcePageReload} className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Ir para Dashboard (Reload Completo)
                  </Button>
                  <Button 
                    onClick={() => window.location.href = '/force-reload'} 
                    variant="outline" 
                    className="w-full"
                  >
                    <Database className="w-4 h-4 mr-2" />
                    Usar Ferramenta de Reload Avançado
                  </Button>
                  <p className="text-sm text-muted-foreground text-center">
                    Se os dados ainda não aparecerem, tente usar o navegador em modo incógnito
                  </p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Instruções Adicionais */}
      <Card>
        <CardHeader>
          <CardTitle>Instruções Adicionais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">Se o problema persistir:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Feche completamente o navegador e abra novamente</li>
              <li>Tente acessar em uma aba anônima/incógnita</li>
              <li>Limpe o cache do navegador manualmente (Ctrl+Shift+Delete)</li>
              <li>Tente usar um navegador diferente</li>
              <li>Aguarde alguns minutos e tente novamente</li>
            </ol>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded">
            <strong>Importante:</strong> Seus dados estão seguros no banco de dados. 
            Este é apenas um problema de exibição no frontend que pode ser resolvido com as ações acima.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}