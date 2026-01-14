"use client";

import { useState, useEffect } from 'react';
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
  const [allLocalStorageKeys, setAllLocalStorageKeys] = useState<any[]>([]);
  const [restoreResults, setRestoreResults] = useState<any>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadResults, setUploadResults] = useState<any>(null);
  const router = useRouter();

  const checkLocalStorageData = () => {
    const keys = [
      // Chaves atuais
      'financasZenTransactions',
      'financasZenBankAccounts', 
      'financasZenCreditCards',
      'financasZenCategories',
      'financasZenVehicles', 
      'financasZenForecastItems', 
      'financasZenVehicleExpenses', 
      'financasZenScheduledMaintenances',
      'financasZenFinancialGoals',
      'financasZenRenovations',
      'financasZenInvestments',
      'financasZenTravelEvents',
      'financasZenSuppliers',
      'financasZenMaterials',
      'financasZenSimulatedRoutes',
      'financasZenRenovationExpenses',
      // Chaves antigas (Finanças em Mãos)
      'financasEmMaosTransactions',
      'financasEmMaosBankAccounts',
      'financasEmMaosCreditCards',
      'financasEmMaosCategories',
      'financasEmMaosVehicles',
      'financasEmMaosForecastItems',
      'financasEmMaosVehicleExpenses',
      'financasEmMaosScheduledMaintenances',
      'financasEmMaosFinancialGoals',
      'financasEmMaosRenovations',
      'financasEmMaosInvestments',
      'financasEmMaosTravels',
      // Chaves simples (backup/restore)
      'transactions',
      'bankAccounts',
      'creditCards',
      'categories',
      'vehicles',
      'forecastItems',
      'vehicleExpenses',
      'scheduledMaintenances',
      'financialGoals',
      'renovations',
      'investments',
      'travels'
    ];
    
    const data: any = {};
    let totalItems = 0;

    keys.forEach(key => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Normalizar o nome da chave para o formato padrão
            let normalizedKey = key;
            if (key.startsWith('financasEmMaos')) {
              normalizedKey = key.replace('financasEmMaos', 'financasZen');
            } else if (!key.startsWith('financasZen')) {
              normalizedKey = `financasZen${key.charAt(0).toUpperCase() + key.slice(1)}`;
            }
            
            // Se já existe uma chave normalizada, manter a que tem mais dados
            if (data[normalizedKey]) {
              if (parsed.length > data[normalizedKey].length) {
                totalItems = totalItems - data[normalizedKey].length + parsed.length;
                data[normalizedKey] = parsed;
              }
            } else {
              data[normalizedKey] = parsed;
              totalItems += parsed.length;
            }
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
      // Primeiro, executar migração de chaves antigas
      setProgress(10);
      console.log('🔄 Executando migração de chaves antigas...');
      
      // Migrar chaves antigas se existirem
      const keyMigrations = {
        'financasEmMaosTransactions': 'financasZenTransactions',
        'financasEmMaosBankAccounts': 'financasZenBankAccounts',
        'financasEmMaosCreditCards': 'financasZenCreditCards',
        'financasEmMaosCategories': 'financasZenCategories',
        'financasEmMaosVehicles': 'financasZenVehicles',
        'financasEmMaosForecastItems': 'financasZenForecastItems',
        'financasEmMaosVehicleExpenses': 'financasZenVehicleExpenses',
        'financasEmMaosScheduledMaintenances': 'financasZenScheduledMaintenances',
        'financasEmMaosFinancialGoals': 'financasZenFinancialGoals',
        'financasEmMaosRenovations': 'financasZenRenovations',
        'financasEmMaosInvestments': 'financasZenInvestments',
        'financasEmMaosTravels': 'financasZenTravelEvents',
        // Chaves simples
        'transactions': 'financasZenTransactions',
        'bankAccounts': 'financasZenBankAccounts',
        'creditCards': 'financasZenCreditCards',
        'categories': 'financasZenCategories',
        'vehicles': 'financasZenVehicles',
        'forecastItems': 'financasZenForecastItems',
        'vehicleExpenses': 'financasZenVehicleExpenses',
        'scheduledMaintenances': 'financasZenScheduledMaintenances',
        'financialGoals': 'financasZenFinancialGoals',
        'renovations': 'financasZenRenovations',
        'investments': 'financasZenInvestments',
        'travels': 'financasZenTravelEvents'
      };

      Object.entries(keyMigrations).forEach(([oldKey, newKey]) => {
        const oldData = localStorage.getItem(oldKey);
        if (oldData) {
          try {
            const parsed = JSON.parse(oldData);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const existingData = localStorage.getItem(newKey);
              if (!existingData || existingData === '[]') {
                localStorage.setItem(newKey, oldData);
                console.log(`✅ Migrado: ${oldKey} → ${newKey} (${parsed.length} itens)`);
              }
              localStorage.removeItem(oldKey);
            }
          } catch (e) {
            console.error(`Erro ao migrar ${oldKey}:`, e);
          }
        }
      });

      // Verificar dados no localStorage após migração de chaves
      setProgress(25);
      const { data, totalItems } = checkLocalStorageData();
      
      if (totalItems === 0) {
        setError('Nenhum dado encontrado no localStorage para migrar.');
        setIsLoading(false);
        return;
      }

      setProgress(50);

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

  const debugLocalStorage = () => {
    const allKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        try {
          const value = localStorage.getItem(key);
          let parsedValue = value;
          let itemCount = 0;
          
          try {
            parsedValue = JSON.parse(value || '');
            if (Array.isArray(parsedValue)) {
              itemCount = parsedValue.length;
            }
          } catch (e) {
            // Não é JSON válido
          }
          
          allKeys.push({
            key,
            value: value?.substring(0, 100) + (value && value.length > 100 ? '...' : ''),
            itemCount,
            isArray: Array.isArray(parsedValue),
            size: value?.length || 0
          });
        } catch (e) {
          allKeys.push({
            key,
            error: (e as Error).message,
            size: 0
          });
        }
      }
    }
    
    setAllLocalStorageKeys(allKeys);
  };

  const restoreMissingData = async () => {
    setIsLoading(true);
    setProgress(0);
    setError(null);
    setRestoreResults(null);

    try {
      setProgress(25);
      
      // Verificar dados no localStorage
      const { data } = checkLocalStorageData();
      
      if (Object.keys(data).length === 0) {
        setError('Nenhum dado encontrado no localStorage para restaurar.');
        setIsLoading(false);
        return;
      }

      setProgress(50);

      // Enviar para API de restauração
      const response = await fetch('/api/restore-missing-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data })
      });

      setProgress(75);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na restauração');
      }

      setProgress(100);
      setRestoreResults(result);

    } catch (err: any) {
      setError(err.message || 'Erro desconhecido na restauração');
    } finally {
      setIsLoading(false);
    }
  };

  const debugSession = async () => {
    try {
      const response = await fetch('/api/debug-session');
      const result = await response.json();
      setDebugInfo(result);
      console.log('🔍 Debug da sessão:', result);
    } catch (error) {
      console.error('Erro no debug:', error);
    }
  };

  const fixUserAndRestore = async () => {
    setIsLoading(true);
    setProgress(0);
    setError(null);
    setRestoreResults(null);

    try {
      setProgress(25);
      
      // Verificar dados no localStorage
      const { data } = checkLocalStorageData();
      
      if (Object.keys(data).length === 0) {
        setError('Nenhum dado encontrado no localStorage para restaurar.');
        setIsLoading(false);
        return;
      }

      setProgress(50);

      // Enviar para API de correção e restauração
      const response = await fetch('/api/fix-user-and-restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data })
      });

      setProgress(75);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na correção e restauração');
      }

      setProgress(100);
      setRestoreResults(result);

    } catch (err: any) {
      setError(err.message || 'Erro desconhecido na correção');
    } finally {
      setIsLoading(false);
    }
  };

  const simpleRestore = async () => {
    setIsLoading(true);
    setError(null);
    setRestoreResults(null);

    try {
      // Passo 1: Criar usuário
      console.log('🔄 Passo 1: Criando usuário...');
      const userResponse = await fetch('/api/create-user-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const userResult = await userResponse.json();
      console.log('👤 Resultado usuário:', userResult);

      if (!userResponse.ok) {
        throw new Error(userResult.error || 'Erro ao criar usuário');
      }

      // Passo 2: Obter dados do localStorage
      const { data } = checkLocalStorageData();
      
      const results = {
        bankAccounts: 0,
        creditCards: 0,
        forecastItems: 0,
        errors: [] as string[]
      };

      // Passo 3: Restaurar contas (uma por vez)
      if (data.financasZenBankAccounts && data.financasZenBankAccounts.length > 0) {
        console.log('🏦 Restaurando contas...');
        const accounts = data.financasZenBankAccounts.slice(0, 3); // Apenas 3 para teste
        
        for (const account of accounts) {
          try {
            const response = await fetch('/api/restore-one-item', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ type: 'bankAccount', item: account })
            });
            
            if (response.ok) {
              results.bankAccounts++;
              console.log(`✅ Conta restaurada: ${account.name}`);
            } else {
              const error = await response.json();
              results.errors.push(`Conta ${account.name}: ${error.error}`);
            }
          } catch (error: any) {
            results.errors.push(`Conta ${account.name}: ${error.message}`);
          }
        }
      }

      // Passo 4: Restaurar cartões (uma por vez)
      if (data.financasZenCreditCards && data.financasZenCreditCards.length > 0) {
        console.log('💳 Restaurando cartões...');
        const cards = data.financasZenCreditCards.slice(0, 3); // Apenas 3 para teste
        
        for (const card of cards) {
          try {
            const response = await fetch('/api/restore-one-item', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ type: 'creditCard', item: card })
            });
            
            if (response.ok) {
              results.creditCards++;
              console.log(`✅ Cartão restaurado: ${card.name || card.bankName}`);
            } else {
              const error = await response.json();
              results.errors.push(`Cartão ${card.name}: ${error.error}`);
            }
          } catch (error: any) {
            results.errors.push(`Cartão ${card.name}: ${error.message}`);
          }
        }
      }

      // Passo 5: Restaurar previsões (uma por vez)
      if (data.financasZenForecastItems && data.financasZenForecastItems.length > 0) {
        console.log('🔮 Restaurando previsões...');
        const forecasts = data.financasZenForecastItems.slice(0, 5); // Apenas 5 para teste
        
        for (const forecast of forecasts) {
          try {
            const response = await fetch('/api/restore-one-item', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ type: 'forecastItem', item: forecast })
            });
            
            if (response.ok) {
              results.forecastItems++;
              console.log(`✅ Previsão restaurada: ${forecast.description}`);
            } else {
              const error = await response.json();
              results.errors.push(`Previsão ${forecast.description}: ${error.error}`);
            }
          } catch (error: any) {
            results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
          }
        }
      }

      const totalRestored = results.bankAccounts + results.creditCards + results.forecastItems;
      
      setRestoreResults({
        success: true,
        restoredCount: totalRestored,
        results,
        message: `${totalRestored} itens restaurados com sucesso!`,
        userCreated: userResult.message.includes('criado')
      });

    } catch (err: any) {
      setError(err.message || 'Erro na restauração simples');
    } finally {
      setIsLoading(false);
    }
  };

  const createBackup = () => {
    try {
      const allData: Record<string, any> = {};
      const keys = Object.keys(localStorage).filter(key => key.startsWith('financasZen'));
      
      keys.forEach(key => {
        try {
          const value = localStorage.getItem(key);
          if (value) {
            allData[key] = JSON.parse(value);
          }
        } catch (e) {
          const value = localStorage.getItem(key);
          if (value) {
            allData[key] = value;
          }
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

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setUploadResults(null);
    setError(null);
  };

  const restoreFromFile = async () => {
    if (!uploadedFile) {
      setError('Nenhum arquivo selecionado');
      return;
    }

    setIsLoading(true);
    setProgress(0);
    setError(null);
    setUploadResults(null);

    try {
      setProgress(25);

      // Ler o arquivo JSON
      const fileContent = await uploadedFile.text();
      const backupData = JSON.parse(fileContent);

      setProgress(50);

      // Enviar para API de restauração
      const response = await fetch('/api/upload-and-restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ backupData })
      });

      setProgress(75);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na restauração');
      }

      setProgress(100);
      setUploadResults(result);

    } catch (err: any) {
      setError(err.message || 'Erro desconhecido na restauração do arquivo');
    } finally {
      setIsLoading(false);
    }
  };

  // Verificar dados ao carregar
  useEffect(() => {
    checkLocalStorageData();
  }, []);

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

          {/* Aviso para Dados Perdidos */}
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription>
              <div className="font-medium text-red-600">🚨 Dados Sumiram? Use a Restauração!</div>
              <p className="text-red-700">Se seus cartões, contas bancárias ou previsões sumiram, clique no botão <strong>"🔄 Restaurar Dados Perdidos"</strong> abaixo. Esta função restaura especificamente esses dados do localStorage.</p>
            </AlertDescription>
          </Alert>

          {/* Upload de Arquivo de Backup */}
          <Alert className="border-blue-200 bg-blue-50">
            <Upload className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <div className="font-medium text-blue-600 mb-2">📁 Restaurar de Arquivo JSON</div>
              <p className="text-blue-700 mb-3">Se você tem um arquivo de backup JSON, pode restaurá-lo aqui.</p>
              <div className="flex gap-3 items-center">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="text-sm"
                  id="file-upload"
                />
                {uploadedFile && (
                  <Button 
                    onClick={restoreFromFile}
                    disabled={isLoading}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isLoading ? 'Restaurando...' : '🚀 Restaurar Arquivo'}
                  </Button>
                )}
              </div>
              {uploadedFile && (
                <p className="text-sm text-blue-600 mt-2">
                  Arquivo selecionado: {uploadedFile.name}
                </p>
              )}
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
                {localStorageData.data.financasZenTransactions && (
                  <div>💰 Transações: {localStorageData.data.financasZenTransactions.length}</div>
                )}
                {localStorageData.data.financasZenBankAccounts && (
                  <div>🏦 Contas Bancárias: {localStorageData.data.financasZenBankAccounts.length}</div>
                )}
                {localStorageData.data.financasZenCreditCards && (
                  <div>💳 Cartões de Crédito: {localStorageData.data.financasZenCreditCards.length}</div>
                )}
                {localStorageData.data.financasZenCategories && (
                  <div>📂 Categorias: {localStorageData.data.financasZenCategories.length}</div>
                )}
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
                {localStorageData.data.financasZenInvestments && (
                  <div>📈 Investimentos: {localStorageData.data.financasZenInvestments.length}</div>
                )}
                {localStorageData.data.financasZenTravelEvents && (
                  <div>✈️ Eventos de Viagem: {localStorageData.data.financasZenTravelEvents.length}</div>
                )}
                {localStorageData.data.financasZenSuppliers && (
                  <div>🏪 Fornecedores: {localStorageData.data.financasZenSuppliers.length}</div>
                )}
                {localStorageData.data.financasZenMaterials && (
                  <div>🧱 Materiais: {localStorageData.data.financasZenMaterials.length}</div>
                )}
                {localStorageData.data.financasZenSimulatedRoutes && (
                  <div>🗺️ Rotas Simuladas: {localStorageData.data.financasZenSimulatedRoutes.length}</div>
                )}
                {localStorageData.data.financasZenRenovationExpenses && (
                  <div>🏗️ Despesas de Reforma: {localStorageData.data.financasZenRenovationExpenses.length}</div>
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

          {/* Resultados da Restauração */}
          {restoreResults && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium text-green-600">🎉 Restauração concluída com sucesso!</p>
                  <div className="text-sm">
                    <p>✅ Contas Bancárias: {restoreResults.results.bankAccounts || 0} restauradas</p>
                    <p>✅ Cartões de Crédito: {restoreResults.results.creditCards || 0} restaurados</p>
                    <p>✅ Previsões: {restoreResults.results.forecastItems || 0} restauradas</p>
                  </div>
                  <div className="text-sm mt-2">
                    <p className="font-medium">Dados atuais no banco:</p>
                    <p>🏦 Contas: {restoreResults.currentData?.bankAccounts || 0}</p>
                    <p>💳 Cartões: {restoreResults.currentData?.creditCards || 0}</p>
                    <p>🔮 Previsões: {restoreResults.currentData?.forecastItems || 0}</p>
                  </div>
                  {restoreResults.results.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-orange-600">Avisos:</p>
                      {restoreResults.results.errors.map((error: string, index: number) => (
                        <p key={index} className="text-xs text-orange-600">{error}</p>
                      ))}
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Resultados do Upload de Arquivo */}
          {uploadResults && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium text-green-600">🎉 Restauração do arquivo concluída!</p>
                  <div className="text-sm">
                    <p>✅ Transações: {uploadResults.results.transactions || 0}</p>
                    <p>✅ Contas Bancárias: {uploadResults.results.bankAccounts || 0}</p>
                    <p>✅ Cartões de Crédito: {uploadResults.results.creditCards || 0}</p>
                    <p>✅ Categorias: {uploadResults.results.categories || 0}</p>
                    <p>✅ Veículos: {uploadResults.results.vehicles || 0}</p>
                    <p>✅ Previsões: {uploadResults.results.forecastItems || 0}</p>
                    <p>✅ Despesas de Veículos: {uploadResults.results.vehicleExpenses || 0}</p>
                  </div>
                  {uploadResults.results.errors && uploadResults.results.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-orange-600">Avisos:</p>
                      {uploadResults.results.errors.map((error: string, index: number) => (
                        <p key={index} className="text-xs text-orange-600">{error}</p>
                      ))}
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Resultados */}
          {results && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium text-green-600">🎉 Migração concluída com sucesso!</p>
                  <div className="text-sm">
                    <p>✅ Transações: {results.results.transactions || 0}</p>
                    <p>✅ Contas Bancárias: {results.results.bankAccounts || 0}</p>
                    <p>✅ Cartões de Crédito: {results.results.creditCards || 0}</p>
                    <p>✅ Categorias: {results.results.categories || 0}</p>
                    <p>✅ Veículos: {results.results.vehicles || 0}</p>
                    <p>✅ Previsões: {results.results.forecastItems || 0}</p>
                    <p>✅ Despesas de Veículos: {results.results.vehicleExpenses || 0}</p>
                    <p>✅ Manutenções: {results.results.scheduledMaintenances || 0}</p>
                    <p>✅ Metas Financeiras: {results.results.financialGoals || 0}</p>
                    <p>✅ Reformas: {results.results.renovations || 0}</p>
                    <p>✅ Investimentos: {results.results.investments || 0}</p>
                    <p>✅ Eventos de Viagem: {results.results.travelEvents || 0}</p>
                    <p>✅ Fornecedores: {results.results.suppliers || 0}</p>
                    <p>✅ Materiais: {results.results.materials || 0}</p>
                    <p>✅ Rotas Simuladas: {results.results.simulatedRoutes || 0}</p>
                    <p>✅ Despesas de Reforma: {results.results.renovationExpenses || 0}</p>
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

          {/* Debug localStorage */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <Button 
                onClick={debugLocalStorage}
                variant="outline"
                className="flex items-center gap-2"
              >
                🔍 Debug localStorage
              </Button>
              
              <Button 
                onClick={debugSession}
                variant="outline"
                className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100"
              >
                🔍 Debug Sessão
              </Button>
            </div>
            
            {debugInfo && (
              <div className="p-4 border rounded bg-yellow-50">
                <h4 className="font-medium mb-2">Debug da Sessão:</h4>
                <div className="space-y-2 text-sm">
                  <div><strong>User ID:</strong> {debugInfo.session?.userId || 'N/A'}</div>
                  <div><strong>Email:</strong> {debugInfo.session?.userEmail || 'N/A'}</div>
                  <div><strong>Usuário existe no DB:</strong> {debugInfo.userInDb ? '✅ Sim' : '❌ Não'}</div>
                  {debugInfo.existingData && (
                    <div>
                      <strong>Dados no banco:</strong>
                      <ul className="ml-4">
                        <li>Contas: {debugInfo.existingData.bankAccounts}</li>
                        <li>Cartões: {debugInfo.existingData.creditCards}</li>
                        <li>Previsões: {debugInfo.existingData.forecastItems}</li>
                        <li>Transações: {debugInfo.existingData.transactions}</li>
                      </ul>
                    </div>
                  )}
                  {debugInfo.error && (
                    <div className="text-red-600"><strong>Erro:</strong> {debugInfo.error}</div>
                  )}
                </div>
              </div>
            )}
            
            {allLocalStorageKeys.length > 0 && (
              <div className="p-4 border rounded bg-gray-50">
                <h4 className="font-medium mb-2">Todas as chaves do localStorage:</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {allLocalStorageKeys.map((item, index) => (
                    <div key={index} className="text-sm p-2 bg-white rounded border">
                      <div className="font-mono text-blue-600">{item.key}</div>
                      {item.isArray && (
                        <div className="text-green-600">Array com {item.itemCount} itens</div>
                      )}
                      <div className="text-gray-500">Tamanho: {item.size} caracteres</div>
                      {item.error && (
                        <div className="text-red-500">Erro: {item.error}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Botões de ação */}
          <div className="flex gap-3 flex-wrap">
            <Button 
              onClick={() => createBackup()}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Criar Backup de Segurança
            </Button>

            <Button 
              onClick={restoreMissingData} 
              disabled={isLoading}
              variant="secondary"
              className="flex items-center gap-2 bg-orange-100 hover:bg-orange-200 text-orange-700"
            >
              {isLoading ? (
                <>Restaurando...</>
              ) : (
                <>
                  🔄 Restaurar Dados Perdidos
                </>
              )}
            </Button>

            <Button 
              onClick={simpleRestore} 
              disabled={isLoading}
              variant="secondary"
              className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-700"
            >
              {isLoading ? (
                <>Restaurando...</>
              ) : (
                <>
                  ⚡ Restauração Simples
                </>
              )}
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
            
            {(results || restoreResults) && (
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