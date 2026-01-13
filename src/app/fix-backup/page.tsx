"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Wrench, RefreshCw } from 'lucide-react';

export default function FixBackupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [diagnostics, setDiagnostics] = useState<any>(null);

  useEffect(() => {
    runDiagnosis();
  }, []);

  const runDiagnosis = () => {
    const expectedKeys = [
      'financasZenVehicles',
      'financasZenForecastItems', 
      'financasZenVehicleExpenses',
      'financasZenScheduledMaintenances',
      'financasZenFinancialGoals',
      'financasZenRenovations'
    ];

    const allKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      allKeys.push(localStorage.key(i));
    }

    const zenKeys = allKeys.filter(key => 
      key && (
        key.includes('financas') || 
        key.includes('Zen') || 
        key.includes('vehicles') || 
        key.includes('forecast') ||
        key.includes('expenses') ||
        key.includes('goals') ||
        key.includes('renovations')
      )
    );

    let hasData = false;
    let issues = [];
    let keyStatus = {};

    expectedKeys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            keyStatus[key] = { status: 'ok', count: parsed.length };
            hasData = true;
          } else if (Array.isArray(parsed) && parsed.length === 0) {
            keyStatus[key] = { status: 'empty', count: 0 };
            issues.push(`${key} está vazio`);
          } else {
            keyStatus[key] = { status: 'invalid', count: 0 };
            issues.push(`${key} tem estrutura incorreta`);
          }
        } catch (e) {
          keyStatus[key] = { status: 'error', count: 0 };
          issues.push(`${key} tem JSON inválido`);
        }
      } else {
        keyStatus[key] = { status: 'missing', count: 0 };
        issues.push(`${key} não existe`);
      }
    });

    // Verificar chaves antigas
    const oldKeys = zenKeys.filter(key => !expectedKeys.includes(key));
    const oldKeysWithData = oldKeys.filter(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          return Array.isArray(parsed) && parsed.length > 0;
        } catch {
          return false;
        }
      }
      return false;
    });

    setDiagnostics({
      hasData,
      issues,
      keyStatus,
      oldKeysWithData,
      totalIssues: issues.length
    });
  };

  const fixAllIssues = async () => {
    setIsLoading(true);
    
    try {
      let fixedCount = 0;
      let migratedCount = 0;
      let normalizedCount = 0;

      // 1. Migrar chaves antigas
      const keyMigrations = {
        'vehicles': 'financasZenVehicles',
        'forecastItems': 'financasZenForecastItems',
        'vehicleExpenses': 'financasZenVehicleExpenses',
        'scheduledMaintenances': 'financasZenScheduledMaintenances',
        'financialGoals': 'financasZenFinancialGoals',
        'renovations': 'financasZenRenovations',
        'financasEmMaosVehicles': 'financasZenVehicles',
        'financasEmMaosForecastItems': 'financasZenForecastItems',
        'financasEmMaosVehicleExpenses': 'financasZenVehicleExpenses',
        'financasEmMaosScheduledMaintenances': 'financasZenScheduledMaintenances',
        'financasEmMaosFinancialGoals': 'financasZenFinancialGoals',
        'financasEmMaosRenovations': 'financasZenRenovations'
      };

      Object.entries(keyMigrations).forEach(([oldKey, newKey]) => {
        const data = localStorage.getItem(oldKey);
        if (data) {
          try {
            const parsed = JSON.parse(data);
            const existingData = localStorage.getItem(newKey);
            
            if (!existingData || existingData === '[]' || existingData === '{}') {
              localStorage.setItem(newKey, data);
              migratedCount++;
              fixedCount++;
            }
            
            localStorage.removeItem(oldKey);
          } catch (e) {
            console.error(`Erro ao migrar ${oldKey}:`, e);
          }
        }
      });

      // 2. Normalizar estruturas
      const expectedKeys = [
        'financasZenVehicles',
        'financasZenForecastItems', 
        'financasZenVehicleExpenses',
        'financasZenScheduledMaintenances',
        'financasZenFinancialGoals',
        'financasZenRenovations'
      ];

      expectedKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
          try {
            const parsed = JSON.parse(data);
            
            if (!Array.isArray(parsed)) {
              if (typeof parsed === 'object' && parsed !== null) {
                const arrayData = Object.values(parsed);
                localStorage.setItem(key, JSON.stringify(arrayData));
                normalizedCount++;
                fixedCount++;
              } else {
                localStorage.setItem(key, JSON.stringify([]));
                normalizedCount++;
                fixedCount++;
              }
            } else {
              const validItems = parsed.filter(item => item && typeof item === 'object' && item.id);
              if (validItems.length !== parsed.length) {
                localStorage.setItem(key, JSON.stringify(validItems));
                normalizedCount++;
                fixedCount++;
              }
            }
          } catch (e) {
            localStorage.setItem(key, JSON.stringify([]));
            normalizedCount++;
            fixedCount++;
          }
        }
      });

      // 3. Verificar resultado final
      let totalItems = 0;
      expectedKeys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
          try {
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) {
              totalItems += parsed.length;
            }
          } catch (e) {
            // Ignorar erros
          }
        }
      });

      setResults({
        success: true,
        fixedCount,
        migratedCount,
        normalizedCount,
        totalItems
      });

      // Executar diagnóstico novamente
      setTimeout(() => {
        runDiagnosis();
      }, 500);

    } catch (error) {
      setResults({
        success: false,
        error: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const reloadPage = () => {
    window.location.href = '/';
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Corrigir Dados do Backup
          </CardTitle>
          <CardDescription>
            Ferramenta para diagnosticar e corrigir problemas com dados restaurados do backup
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Diagnóstico */}
          {diagnostics && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">🔍 Diagnóstico</h3>
              
              {diagnostics.hasData && diagnostics.totalIssues === 0 ? (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium text-green-600">🎉 Tudo OK!</div>
                    <p>Seus dados estão corretos e devem aparecer na aplicação.</p>
                  </AlertDescription>
                </Alert>
              ) : diagnostics.hasData && diagnostics.totalIssues > 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium text-orange-600">⚠️ Problemas Menores</div>
                    <p>Alguns dados estão corretos, mas há {diagnostics.totalIssues} problemas que podem ser corrigidos.</p>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium">❌ Problemas Graves</div>
                    <p>Nenhum dado válido encontrado. É necessário restaurar o backup novamente.</p>
                  </AlertDescription>
                </Alert>
              )}

              {/* Status das chaves */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(diagnostics.keyStatus).map(([key, status]: [string, any]) => (
                  <div key={key} className="p-3 border rounded-lg">
                    <div className="font-mono text-sm">{key}</div>
                    <div className="flex items-center gap-2 mt-1">
                      {status.status === 'ok' && <span className="text-green-600">✅ OK ({status.count} itens)</span>}
                      {status.status === 'empty' && <span className="text-orange-600">⚠️ Vazio</span>}
                      {status.status === 'invalid' && <span className="text-red-600">❌ Estrutura inválida</span>}
                      {status.status === 'error' && <span className="text-red-600">❌ JSON inválido</span>}
                      {status.status === 'missing' && <span className="text-red-600">❌ Não encontrada</span>}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chaves antigas encontradas */}
              {diagnostics.oldKeysWithData.length > 0 && (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <h4 className="font-medium text-orange-800">🔄 Chaves antigas encontradas:</h4>
                  <ul className="mt-2 space-y-1">
                    {diagnostics.oldKeysWithData.map(key => (
                      <li key={key} className="font-mono text-sm text-orange-700">{key}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-orange-600 mt-2">Estas chaves precisam ser migradas para o formato atual.</p>
                </div>
              )}
            </div>
          )}

          {/* Botões de ação */}
          <div className="flex gap-4">
            <Button 
              onClick={fixAllIssues} 
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Wrench className="h-4 w-4" />
              )}
              {isLoading ? 'Corrigindo...' : 'Corrigir Todos os Problemas'}
            </Button>
            
            <Button variant="outline" onClick={runDiagnosis}>
              🔍 Executar Diagnóstico Novamente
            </Button>
          </div>

          {/* Resultados */}
          {results && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">🔧 Resultado das Correções</h3>
              
              {results.success ? (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div className="font-medium text-green-600">🎉 Correções concluídas!</div>
                      <div className="text-sm space-y-1">
                        <p>✅ {results.migratedCount} chaves migradas</p>
                        <p>✅ {results.normalizedCount} estruturas normalizadas</p>
                        <p>✅ {results.totalItems} itens totais encontrados</p>
                      </div>
                      {results.totalItems > 0 && (
                        <div className="mt-4">
                          <Button onClick={reloadPage} className="flex items-center gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Ir para Aplicação Principal
                          </Button>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium">❌ Erro nas correções</div>
                    <p>{results.error}</p>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}