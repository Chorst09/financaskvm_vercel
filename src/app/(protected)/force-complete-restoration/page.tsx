'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle, CheckCircle, XCircle, Trash2, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ForceCompleteRestorationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [confirmed, setConfirmed] = useState(false);

  const executeCompleteRestoration = async () => {
    if (!confirmed) {
      alert('Por favor, confirme que deseja executar a restauração completa.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/force-complete-restoration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      const result = await response.json();
      setResults(result);
      
    } catch (error) {
      console.error('Erro na restauração:', error);
      setResults({ 
        success: false, 
        error: 'Erro ao executar restauração completa' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-red-600">Restauração Completa DEFINITIVA</h1>
          <p className="text-muted-foreground">
            ⚠️ ATENÇÃO: Esta operação irá DELETAR todos os dados existentes e restaurar do backup
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard')} variant="outline">
          Voltar ao Dashboard
        </Button>
      </div>

      {/* Aviso Importante */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-5 h-5" />
            OPERAÇÃO DESTRUTIVA
          </CardTitle>
          <CardDescription className="text-red-600">
            Esta operação é irreversível e irá substituir TODOS os dados atuais
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-red-700">
            <p><strong>O que esta operação faz:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>🗑️ DELETA todos os dados existentes (transações, contas, cartões, previsões, etc.)</li>
              <li>📦 Carrega o backup completo (backup.json)</li>
              <li>✨ Recria TODOS os dados do zero</li>
              <li>🔄 Força atualização completa do sistema</li>
            </ul>
            
            <div className="bg-white border border-red-200 p-3 rounded mt-4">
              <p><strong>Dados que serão restaurados:</strong></p>
              <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                <div>• 11 Transações</div>
                <div>• 3 Contas Bancárias</div>
                <div>• 7 Cartões de Crédito</div>
                <div>• 296 Previsões</div>
                <div>• 1 Veículo</div>
                <div>• 3 Categorias</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Informações do Usuário */}
      <Card>
        <CardHeader>
          <CardTitle>Usuário Alvo</CardTitle>
          <CardDescription>Os dados serão restaurados para este usuário</CardDescription>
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

      {/* Confirmação e Execução */}
      <Card>
        <CardHeader>
          <CardTitle>Confirmação Obrigatória</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="confirm"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="confirm" className="text-sm font-medium">
              Eu entendo que esta operação irá DELETAR todos os meus dados atuais e substituí-los pelo backup
            </label>
          </div>
          
          <Button 
            onClick={executeCompleteRestoration} 
            disabled={loading || !confirmed}
            variant="destructive"
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Executando Restauração Completa...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                EXECUTAR RESTAURAÇÃO COMPLETA
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Resultados */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {results.success ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
              Resultado da Restauração Completa
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.success ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                  <strong>✅ RESTAURAÇÃO COMPLETA EXECUTADA COM SUCESSO!</strong>
                </div>
                
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.transactions || 0}</div>
                    <div className="text-sm text-muted-foreground">Transações</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.bankAccounts || 0}</div>
                    <div className="text-sm text-muted-foreground">Contas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.creditCards || 0}</div>
                    <div className="text-sm text-muted-foreground">Cartões</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.forecastItems || 0}</div>
                    <div className="text-sm text-muted-foreground">Previsões</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.vehicles || 0}</div>
                    <div className="text-sm text-muted-foreground">Veículos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{results.results?.categories || 0}</div>
                    <div className="text-sm text-muted-foreground">Categorias</div>
                  </div>
                </div>

                {results.results?.errors && results.results.errors.length > 0 && (
                  <div className="bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded">
                    <strong>⚠️ Alguns erros ocorreram:</strong>
                    <ul className="mt-2 text-sm">
                      {results.results.errors.map((error: string, index: number) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2">
                  <Button 
                    onClick={() => window.location.href = '/dashboard'} 
                    className="w-full"
                    size="lg"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    IR PARA DASHBOARD (RELOAD COMPLETO)
                  </Button>
                  <p className="text-sm text-muted-foreground text-center">
                    Os dados devem aparecer imediatamente no dashboard
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                <strong>❌ Erro na restauração completa:</strong>
                <p className="mt-1">{results.error}</p>
                {results.details && (
                  <p className="mt-1 text-sm">{results.details}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instruções Finais */}
      <Card>
        <CardHeader>
          <CardTitle>Após a Restauração</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1.</strong> Clique em "IR PARA DASHBOARD" após o sucesso</p>
            <p><strong>2.</strong> Os dados devem aparecer imediatamente</p>
            <p><strong>3.</strong> Se não aparecerem, recarregue a página (F5)</p>
            <p><strong>4.</strong> Em último caso, tente modo incógnito</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}