'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTransactions } from '@/hooks/useTransactions';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useCreditCards } from '@/hooks/useCreditCards';

export default function DebugDataPage() {
  const { data: session } = useSession();
  const [localStorageData, setLocalStorageData] = useState<any>({});
  const [migrationStatus, setMigrationStatus] = useState<any>(null);
  
  // Hooks do banco de dados
  const { transactions, loading: transactionsLoading } = useTransactions();
  const { accounts, loading: accountsLoading } = useBankAccounts();
  const { cards, loading: cardsLoading } = useCreditCards();

  useEffect(() => {
    // Verificar dados no localStorage
    const checkLocalStorage = () => {
      const data: any = {};
      
      // Verificar todas as chaves do localStorage relacionadas ao sistema
      const keys = [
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
        'financasZenRenovationExpenses'
      ];

      keys.forEach(key => {
        try {
          const value = localStorage.getItem(key);
          if (value) {
            const parsed = JSON.parse(value);
            data[key] = {
              exists: true,
              count: Array.isArray(parsed) ? parsed.length : 1,
              data: parsed
            };
          } else {
            data[key] = { exists: false, count: 0 };
          }
        } catch (error) {
          data[key] = { exists: false, count: 0, error: error.message };
        }
      });

      setLocalStorageData(data);
    };

    checkLocalStorage();
  }, []);

  const handleMigration = async () => {
    try {
      setMigrationStatus({ loading: true });
      
      const response = await fetch('/api/migrate-localStorage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: localStorageData }),
      });

      const result = await response.json();
      setMigrationStatus(result);
    } catch (error) {
      setMigrationStatus({ 
        error: 'Erro ao executar migração',
        details: error.message 
      });
    }
  };

  const clearLocalStorage = () => {
    Object.keys(localStorageData).forEach(key => {
      if (localStorageData[key].exists) {
        localStorage.removeItem(key);
      }
    });
    window.location.reload();
  };

  if (!session) {
    return <div>Você precisa estar logado para acessar esta página.</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Debug de Dados</h1>
        <Badge variant="outline">Usuário: {session.user?.email}</Badge>
      </div>

      {/* Status dos Dados no Banco */}
      <Card>
        <CardHeader>
          <CardTitle>Dados no Banco de Dados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded">
              <h3 className="font-semibold">Transações</h3>
              <p className="text-2xl font-bold text-blue-600">
                {transactionsLoading ? 'Carregando...' : transactions.length}
              </p>
            </div>
            <div className="p-4 border rounded">
              <h3 className="font-semibold">Contas Bancárias</h3>
              <p className="text-2xl font-bold text-green-600">
                {accountsLoading ? 'Carregando...' : accounts.length}
              </p>
            </div>
            <div className="p-4 border rounded">
              <h3 className="font-semibold">Cartões de Crédito</h3>
              <p className="text-2xl font-bold text-purple-600">
                {cardsLoading ? 'Carregando...' : cards.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status dos Dados no localStorage */}
      <Card>
        <CardHeader>
          <CardTitle>Dados no localStorage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(localStorageData).map(([key, value]: [string, any]) => (
              <div key={key} className="p-4 border rounded">
                <h3 className="font-semibold text-sm">{key.replace('financasZen', '')}</h3>
                <div className="flex items-center gap-2">
                  <Badge variant={value.exists ? 'default' : 'secondary'}>
                    {value.exists ? 'Existe' : 'Vazio'}
                  </Badge>
                  <span className="text-lg font-bold">
                    {value.count} itens
                  </span>
                </div>
                {value.error && (
                  <p className="text-red-500 text-xs mt-1">{value.error}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Ações de Migração */}
      <Card>
        <CardHeader>
          <CardTitle>Ações de Migração</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={handleMigration} disabled={migrationStatus?.loading}>
              {migrationStatus?.loading ? 'Migrando...' : 'Migrar localStorage para Banco'}
            </Button>
            <Button variant="destructive" onClick={clearLocalStorage}>
              Limpar localStorage
            </Button>
          </div>

          {migrationStatus && (
            <div className="p-4 border rounded">
              <h3 className="font-semibold mb-2">Resultado da Migração:</h3>
              <pre className="text-sm bg-gray-100 p-2 rounded overflow-auto">
                {JSON.stringify(migrationStatus, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dados Detalhados do localStorage */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Detalhados (localStorage)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(localStorageData).map(([key, value]: [string, any]) => {
              if (!value.exists || !value.data) return null;
              
              return (
                <div key={key} className="border rounded p-4">
                  <h3 className="font-semibold mb-2">{key}</h3>
                  <details>
                    <summary className="cursor-pointer text-blue-600">
                      Ver dados ({value.count} itens)
                    </summary>
                    <pre className="text-xs bg-gray-100 p-2 rounded mt-2 overflow-auto max-h-40">
                      {JSON.stringify(value.data, null, 2)}
                    </pre>
                  </details>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}