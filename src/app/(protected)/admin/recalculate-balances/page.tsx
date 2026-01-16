'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export default function RecalculateBalancesPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState('');

  const handleRecalculate = async () => {
    setLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await fetch('/api/admin/recalculate-balances', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao recalcular saldos');
      }

      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Recalcular Saldos das Contas</CardTitle>
          <CardDescription>
            Esta ferramenta recalcula os saldos de todas as suas contas bancárias baseado nas transações registradas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>⚠️ Atenção:</strong> Esta ação irá recalcular os saldos de todas as suas contas bancárias.
              O saldo será calculado baseado em todas as transações com status "completado".
            </p>
          </div>

          <Button
            onClick={handleRecalculate}
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Recalculando...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Recalcular Saldos
              </>
            )}
          </Button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {results && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                ✅ {results.message}
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Resultados:</h3>
                {results.results.map((result: any) => (
                  <Card key={result.accountId} className="bg-slate-50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{result.accountName}</h4>
                          <p className="text-sm text-gray-600">
                            {result.transactionsCount} transações processadas
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Saldo anterior:</p>
                          <p className="text-lg font-semibold text-red-600">
                            R$ {result.oldBalance.toFixed(2).replace('.', ',')}
                          </p>
                          <p className="text-sm text-gray-600 mt-2">Novo saldo:</p>
                          <p className="text-lg font-semibold text-green-600">
                            R$ {result.newBalance.toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
