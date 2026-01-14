"use client";

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function CopyDataPage() {
  const { data: session } = useSession();
  const [log, setLog] = useState<string[]>([]);
  const [stats, setStats] = useState({ vehicles: 0, forecasts: 0, expenses: 0 });
  const [loading, setLoading] = useState(false);

  const addLog = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    const time = new Date().toLocaleTimeString();
    const emoji = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️'
    }[type];
    setLog(prev => [...prev, `[${time}] ${emoji} ${message}`]);
  };

  const copyVehicles = async () => {
    try {
      const userId = (session?.user as any)?.id;
      if (userId) {
        localStorage.setItem('dataRestoredForUser', userId);
      }
      
      addLog('Buscando veículos do banco...', 'info');
      
      const response = await fetch('/api/vehicles');
      if (!response.ok) throw new Error('Erro ao buscar veículos');
      
      const vehicles = await response.json();
      localStorage.setItem('financasZenVehicles', JSON.stringify(vehicles));
      
      setStats(prev => ({ ...prev, vehicles: vehicles.length }));
      addLog(`${vehicles.length} veículos copiados!`, 'success');
      
      return vehicles.length;
    } catch (error: any) {
      addLog(`Erro: ${error.message}`, 'error');
      return 0;
    }
  };

  const copyForecasts = async () => {
    try {
      const userId = (session?.user as any)?.id;
      if (userId) {
        localStorage.setItem('dataRestoredForUser', userId);
      }
      
      addLog('Buscando previsões do banco...', 'info');
      
      const response = await fetch('/api/forecast');
      if (!response.ok) throw new Error('Erro ao buscar previsões');
      
      const forecasts = await response.json();
      localStorage.setItem('financasZenForecastItems', JSON.stringify(forecasts));
      
      setStats(prev => ({ ...prev, forecasts: forecasts.length }));
      addLog(`${forecasts.length} previsões copiadas!`, 'success');
      
      return forecasts.length;
    } catch (error: any) {
      addLog(`Erro: ${error.message}`, 'error');
      return 0;
    }
  };

  const copyExpenses = async () => {
    try {
      const userId = (session?.user as any)?.id;
      if (userId) {
        localStorage.setItem('dataRestoredForUser', userId);
      }
      
      addLog('Buscando despesas do banco...', 'info');
      
      const response = await fetch('/api/vehicle-expenses');
      if (!response.ok) throw new Error('Erro ao buscar despesas');
      
      const expenses = await response.json();
      localStorage.setItem('financasZenVehicleExpenses', JSON.stringify(expenses));
      
      setStats(prev => ({ ...prev, expenses: expenses.length }));
      addLog(`${expenses.length} despesas copiadas!`, 'success');
      
      return expenses.length;
    } catch (error: any) {
      addLog(`Erro: ${error.message}`, 'error');
      return 0;
    }
  };

  const copyAll = async () => {
    setLoading(true);
    setLog([]);
    
    try {
      const userId = (session?.user as any)?.id;
      
      if (!userId) {
        addLog('Erro: Usuário não autenticado', 'error');
        return;
      }

      addLog('Iniciando cópia completa...', 'info');
      addLog(`Usuário: ${session?.user?.email}`, 'info');
      addLog('Ativando proteção permanente contra limpeza...', 'warning');
      
      // Salvar userId para proteção permanente
      localStorage.setItem('dataRestoredForUser', userId);
      
      await copyVehicles();
      await copyForecasts();
      await copyExpenses();
      
      addLog('Cópia completa finalizada!', 'success');
      addLog('Dados protegidos permanentemente!', 'success');
      addLog('Mesmo após logout/login, dados serão mantidos!', 'success');
      addLog('Recarregando em 3 segundos...', 'info');
      
      setTimeout(() => {
        window.location.href = '/vehicles';
      }, 3000);
      
    } catch (error: any) {
      addLog(`Erro geral: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>🔄 Copiar Dados para LocalStorage</CardTitle>
          <CardDescription>
            Esta ferramenta copia os dados do banco de dados PostgreSQL para o localStorage do navegador.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Estatísticas */}
          {(stats.vehicles > 0 || stats.forecasts > 0 || stats.expenses > 0) && (
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{stats.vehicles}</div>
                <div className="text-sm text-gray-600">Veículos</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">{stats.forecasts}</div>
                <div className="text-sm text-gray-600">Previsões</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">{stats.expenses}</div>
                <div className="text-sm text-gray-600">Despesas</div>
              </div>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-3 flex-wrap">
            <Button onClick={copyVehicles} disabled={loading} variant="outline">
              🚗 Copiar Veículos
            </Button>
            <Button onClick={copyForecasts} disabled={loading} variant="outline">
              📊 Copiar Previsões
            </Button>
            <Button onClick={copyExpenses} disabled={loading} variant="outline">
              ⛽ Copiar Despesas
            </Button>
            <Button onClick={copyAll} disabled={loading}>
              {loading ? 'Copiando...' : '🚀 Copiar Tudo'}
            </Button>
            <Button onClick={() => setLog([])} variant="ghost">
              🗑️ Limpar Log
            </Button>
          </div>

          {/* Log */}
          {log.length > 0 && (
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto font-mono text-sm">
              {log.map((entry, i) => (
                <div key={i} className="mb-1">{entry}</div>
              ))}
            </div>
          )}

          {/* Instruções */}
          {log.length === 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">📝 Como Usar:</h3>
              <ol className="list-decimal list-inside space-y-1 text-blue-800">
                <li>Clique em "🚀 Copiar Tudo" para copiar todos os dados</li>
                <li>Aguarde a conclusão (cerca de 3 segundos)</li>
                <li>Você será redirecionado automaticamente</li>
                <li>Os dados aparecerão na interface!</li>
              </ol>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
