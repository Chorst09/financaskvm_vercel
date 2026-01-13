"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertCircle, Database, HardDrive, ArrowRight, Download, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MigratePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [localStorageData, setLocalStorageData] = useState<any>(null);
  const router = useRouter();

  const checkLocalStorageData = () => {
    const keys = [
      'financasZenVehicles', 
      'financasZenForecastItems', 
      'financasZenVehicleExpenses', 
      'financasZenScheduledMaintenances',
      'financasZenFinancialGoals',
      'financasZenRenovations'
    ];
    
    const data: any = {};
    let totalItems = 0;

    keys.forEach(key => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            data[key] = parsed;
            totalItems += parsed.length;
          }
        } catch (e) {
          console.error(`Erro ao ler ${key}:`, e);
        }
      }
    });

    setLocalStorageData({ data, totalItems });
    return { data, totalItems };
  };

  const migrateData = async () => {
    setIsLoading(true);
    setProgress(0);
    setError(null);
    setResults(null);

    try {
      // Verificar dados no localStorage
      const { data, totalItems } = checkLocalStorageData();
      
      if (totalItems === 0) {
        setError('Nenhum dado encontrado no localStorage para migrar.');
        setIsLoading(false);
        return;
      }

      setProgress(25);

      // Enviar para API de migração
      const response = await fetch('/api/migrate-localStorage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data })
      });

      setProgress(75);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na migração');
      }

      setProgress(100);
      setResults(result);

    } catch (err: any) {
      setError(err.message || 'Erro desconhecido na migração');
    } finally {
      setIsLoading(false);
    }
  };

  const createBackup = () => {
    try {
      const allData = {};
      const keys = Object.keys(localStorage).filter(key => key.startsWith('financasZen'));
      
      keys.forEach(key => {
        try {
          allData[key] = JSON.parse(localStorage.getItem(key));
        } catch (e) {
          allData[key] = localStorage.getItem(key);
        }
      });

      allData['_metadata'] = {
        timestamp: new Date().toISOString(),
        domain: window.location.hostname,
        totalKeys: keys.length,
        version: '1.0',
        type: 'pre_migration_backup'
      };

      const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financas-zen-backup-pre-migration-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      console.error('Erro ao criar backup:', error);
      return false;
    }
  };

  // Verificar dados ao carregar
  useState(() => {
    checkLocalStorageData();
  });

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Migração para Banco de Dados
          </CardTitle>
          <CardDescription>
            Migre seus dados do armazenamento local para o banco de dados para maior segurança e sincronização entre dispositivos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Aviso Importante */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-medium text-orange-600">⚠️ Migração Obrigatória</div>
              <p>Para garantir a segurança dos seus dados e habilitar a sincronização entre dispositivos, é necessário migrar seus dados para o banco de dados.</p>
            </AlertDescription>
          </Alert>

          {/* Status dos dados locais */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg border">
              <HardDrive className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium">Armazenamento Local</p>
                <p className="text-sm text-muted-foreground">
                  {localStorageData ? `${localStorageData.totalItems} itens encontrados` : 'Verificando...'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-4 bg-green-50 rounded-lg border">
              <Database className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium">Banco de Dados</p>
                <p className="text-sm text-muted-foreground">Seguro e sincronizado</p>
              </div>
            </div>
          </div>

          {/* Detalhes dos dados */}
          {localStorageData && localStorageData.totalItems > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium">Dados encontrados para migração:</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {localStorageData.data.financasZenVehicles && (
                  <div>🚗 Veículos: {localStorageData.data.financasZenVehicles.length}</div>
                )}
                {localStorageData.data.financasZenForecastItems && (
                  <div>🔮 Previsões: {localStorageData.data.financasZenForecastItems.length}</div>
                )}
                {localStorageData.data.financasZenVehicleExpenses && (
                  <div>⛽ Despesas de Veículos: {localStorageData.data.financasZenVehicleExpenses.length}</div>
                )}
                {localStorageData.data.financasZenScheduledMaintenances && (
                  <div>🔧 Manutenções: {localStorageData.data.financasZenScheduledMaintenances.length}</div>
                )}
                {localStorageData.data.financasZenFinancialGoals && (
                  <div>🎯 Metas Financeiras: {localStorageData.data.financasZenFinancialGoals.length}</div>
                )}
                {localStorageData.data.financasZenRenovations && (
                  <div>🏠 Reformas: {localStorageData.data.financasZenRenovations.length}</div>
                )}
              </div>
            </div>
          )}

          {/* Progresso */}
          {isLoading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Migrando dados...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          {/* Resultados */}
          {results && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium text-green-600">🎉 Migração concluída com sucesso!</p>
                  <div className="text-sm">
                    <p>✅ Veículos: {results.results.vehicles}</p>
                    <p>✅ Previsões: {results.results.forecastItems}</p>
                    <p>✅ Despesas de Veículos: {results.results.vehicleExpenses}</p>
                    <p>✅ Manutenções: {results.results.scheduledMaintenances}</p>
                    <p>✅ Metas Financeiras: {results.results.financialGoals}</p>
                    <p>✅ Reformas: {results.results.renovations}</p>
                  </div>
                  {results.results.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-orange-600">Avisos:</p>
                      {results.results.errors.map((error: string, index: number) => (
                        <p key={index} className="text-xs text-orange-600">{error}</p>
                      ))}
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Erro */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Botões de ação */}
          <div className="flex gap-3">
            <Button 
              onClick={() => createBackup()}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Criar Backup de Segurança
            </Button>
            
            <Button 
              onClick={migrateData} 
              disabled={isLoading || (localStorageData && localStorageData.totalItems === 0)}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <>Migrando...</>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Migrar Dados
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
            
            {results && (
              <Button 
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2"
              >
                Ir para Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>

          {localStorageData && localStorageData.totalItems === 0 && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium text-green-600">✅ Nenhum dado local encontrado</div>
                <p>Seus dados já estão no banco de dados ou você pode começar a usar a aplicação normalmente.</p>
              </AlertDescription>
            </Alert>
          )}

        </CardContent>
      </Card>
    </div>
  );
}