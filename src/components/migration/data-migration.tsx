"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertCircle, Database, HardDrive } from 'lucide-react';

export function DataMigration() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const checkLocalStorageData = () => {
    const keys = ['financasZenVehicles', 'financasZenForecastItems', 'financasZenVehicleExpenses', 'financasZenScheduledMaintenances'];
    const data: any = {};
    let totalItems = 0;

    keys.forEach(key => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            data[key.replace('financasZen', '').toLowerCase()] = parsed;
            totalItems += parsed.length;
          }
        } catch (e) {
          console.error(`Erro ao ler ${key}:`, e);
        }
      }
    });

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

      // Preparar dados para migração
      const migrationData = {
        vehicles: data.vehicles || [],
        forecastItems: data.forecastitems || [],
        vehicleExpenses: data.vehicleexpenses || [],
        scheduledMaintenances: data.scheduledmaintenances || []
      };

      setProgress(50);

      // Enviar para API de migração
      const response = await fetch('/api/migrate-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(migrationData)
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

  const { data, totalItems } = checkLocalStorageData();

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Migração de Dados para Banco
        </CardTitle>
        <CardDescription>
          Migre seus dados do armazenamento local para o banco de dados para maior segurança e sincronização.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Status dos dados locais */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
            <HardDrive className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-sm font-medium">Armazenamento Local</p>
              <p className="text-xs text-muted-foreground">{totalItems} itens encontrados</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
            <Database className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-sm font-medium">Banco de Dados</p>
              <p className="text-xs text-muted-foreground">Pronto para receber</p>
            </div>
          </div>
        </div>

        {/* Detalhes dos dados */}
        {totalItems > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Dados encontrados:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {data.vehicles && <div>🚗 Veículos: {data.vehicles.length}</div>}
              {data.forecastitems && <div>🔮 Previsões: {data.forecastitems.length}</div>}
              {data.vehicleexpenses && <div>⛽ Despesas: {data.vehicleexpenses.length}</div>}
              {data.scheduledmaintenances && <div>🔧 Manutenções: {data.scheduledmaintenances.length}</div>}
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
              <div className="space-y-1">
                <p className="font-medium">Migração concluída com sucesso!</p>
                <div className="text-sm">
                  <p>✅ Veículos: {results.results.vehicles}</p>
                  <p>✅ Previsões: {results.results.forecastItems}</p>
                  <p>✅ Despesas: {results.results.vehicleExpenses}</p>
                  <p>✅ Manutenções: {results.results.scheduledMaintenances}</p>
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

        {/* Botão de migração */}
        <div className="flex gap-2">
          <Button 
            onClick={migrateData} 
            disabled={isLoading || totalItems === 0}
            className="flex-1"
          >
            {isLoading ? 'Migrando...' : 'Iniciar Migração'}
          </Button>
          
          {results && (
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
            >
              Recarregar Página
            </Button>
          )}
        </div>

        {totalItems === 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Nenhum dado encontrado no armazenamento local. Seus dados podem já estar no banco de dados ou você pode precisar restaurar um backup primeiro.
            </AlertDescription>
          </Alert>
        )}

      </CardContent>
    </Card>
  );
}