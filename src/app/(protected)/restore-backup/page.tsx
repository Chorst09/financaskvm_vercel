'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Upload, CheckCircle, XCircle, AlertTriangle, Database, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RestoreBackupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [backupData, setBackupData] = useState<any>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          setBackupData(data);
          console.log('Backup carregado:', data);
        } catch (error) {
          alert('Erro ao ler arquivo JSON. Verifique se o formato está correto.');
        }
      };
      reader.readAsText(file);
    }
  };

  const restoreFromSystemBackup = async () => {
    setLoading(true);
    try {
      // Carregar o backup via API
      const backupResponse = await fetch('/api/get-system-backup');
      const backupResult = await backupResponse.json();
      
      if (!backupResult.success) {
        throw new Error(backupResult.error || 'Erro ao carregar backup do sistema');
      }
      
      console.log('Backup do sistema carregado:', backupResult.data);
      
      // Restaurar dados
      const restoreResponse = await fetch('/api/restore-from-backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ backupData: backupResult.data })
      });
      
      const result = await restoreResponse.json();
      setResults(result);
      
    } catch (error) {
      console.error('Erro na restauração:', error);
      setResults({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro ao restaurar dados do backup do sistema'
      });
    } finally {
      setLoading(false);
    }
  };

  const restoreFromUploadedFile = async () => {
    if (!backupData) {
      alert('Por favor, carregue um arquivo de backup primeiro.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/restore-from-backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ backupData })
      });
      
      const result = await response.json();
      setResults(result);
      
    } catch (error) {
      console.error('Erro na restauração:', error);
      setResults({ 
        success: false, 
        error: 'Erro ao restaurar dados do arquivo carregado' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Restaurar Backup</h1>
          <p className="text-muted-foreground">
            Restaure seus dados a partir de um arquivo de backup JSON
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
          <CardDescription>Os dados serão restaurados para este usuário</CardDescription>
        </CardHeader>
        <CardContent>
          {session?.user && (
            <div className="space-y-2">
              <p><strong>Email:</strong> {session.user.email}</p>
              <p><strong>Nome:</strong> {session.user.name}</p>
              <div className="flex items-center gap-2 mt-4">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <span className="text-orange-600 font-medium">
                  ATENÇÃO: Esta operação irá sobrescrever dados existentes
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Opções de Restauração */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backup do Sistema */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Backup do Sistema
            </CardTitle>
            <CardDescription>
              Restaurar dados do arquivo backup.json do sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded">
              <strong>Dados disponíveis no backup do sistema:</strong>
              <ul className="mt-2 text-sm">
                <li>• 9 Transações (Salário, Ajuda de custo, etc.)</li>
                <li>• 3 Contas Bancárias (Bradesco, Inter, Caixa)</li>
                <li>• 3 Cartões de Crédito (Bradesco, BRB, Nubank)</li>
                <li>• 1 Veículo (Toyota Rav4 Sx Hybrid 2021)</li>
                <li>• 2 Categorias Customizadas</li>
              </ul>
            </div>
            
            <Button 
              onClick={restoreFromSystemBackup} 
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Restaurando...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  Restaurar do Sistema
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Upload de Arquivo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload de Arquivo
            </CardTitle>
            <CardDescription>
              Carregue seu próprio arquivo de backup JSON
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <FileText className="w-8 h-8 mx-auto text-gray-400 mb-2" />
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
                id="backup-file"
              />
              <label
                htmlFor="backup-file"
                className="cursor-pointer text-blue-600 hover:text-blue-800"
              >
                Clique para selecionar arquivo JSON
              </label>
              <p className="text-sm text-gray-500 mt-1">
                Formato: backup.json ou similar
              </p>
            </div>

            {backupData && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                <strong>✅ Arquivo carregado com sucesso!</strong>
                <div className="text-sm mt-1">
                  <p>Transações: {backupData.transactions?.length || 0}</p>
                  <p>Contas: {backupData.bankAccounts?.length || 0}</p>
                  <p>Cartões: {backupData.creditCards?.length || 0}</p>
                  <p>Veículos: {backupData.vehicles?.length || 0}</p>
                </div>
              </div>
            )}
            
            <Button 
              onClick={restoreFromUploadedFile} 
              disabled={loading || !backupData}
              variant="outline"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Restaurando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Restaurar do Arquivo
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
            <CardTitle className="flex items-center gap-2">
              {results.success ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
              Resultado da Restauração
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.success ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                  <strong>✅ Dados restaurados com sucesso!</strong>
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
                    onClick={() => window.location.href = '/force-reload'} 
                    className="w-full"
                  >
                    Ir para Reload Avançado
                  </Button>
                  <Button 
                    onClick={() => router.push('/dashboard')} 
                    variant="outline"
                    className="w-full"
                  >
                    Ir para Dashboard
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                <strong>❌ Erro na restauração:</strong>
                <p className="mt-1">{results.error}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle>Instruções</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1. Backup do Sistema:</strong> Use esta opção para restaurar os dados do backup.json que está no sistema</p>
            <p><strong>2. Upload de Arquivo:</strong> Carregue seu próprio arquivo de backup JSON</p>
            <p><strong>3. Após a restauração:</strong> Use a ferramenta de "Reload Avançado" para forçar a atualização no frontend</p>
            <p><strong>4. Formato do JSON:</strong> O arquivo deve conter as chaves: transactions, bankAccounts, creditCards, vehicles, etc.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}