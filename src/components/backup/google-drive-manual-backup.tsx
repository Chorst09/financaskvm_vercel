"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Cloud, Download, Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useDataBackup } from '@/hooks/useDataBackup';

export function GoogleDriveManualBackup() {
  const { isLoggedIn, isSaving, login } = useDataBackup();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState<any>(null);

  const handleManualBackup = async () => {
    if (!isLoggedIn) {
      setMessage('❌ Você precisa estar conectado ao Google Drive');
      return;
    }

    try {
      setLoading(true);
      setMessage('⏳ Buscando dados do banco...');
      setStats(null);

      // 1. Buscar dados do banco via API
      const response = await fetch('/api/backup/google-drive/export');
      
      if (!response.ok) {
        throw new Error('Erro ao buscar dados do banco');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Erro ao preparar dados');
      }

      setMessage('⏳ Salvando no Google Drive...');

      // 2. Salvar no Google Drive usando a biblioteca
      const { saveToDrive } = await import('@/lib/google-drive-service');
      await saveToDrive(result.data, true); // true = criar nova versão

      setStats(result.stats);
      setMessage('✅ Backup manual salvo no Google Drive com sucesso!');

    } catch (error: any) {
      console.error('Erro no backup manual:', error);
      setMessage(`❌ Erro: ${error.message}`);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      await login(true); // true = forçar consent
    } catch (error: any) {
      setMessage(`❌ Erro ao conectar: ${error.message}`);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="w-5 h-5" />
          Backup Manual no Google Drive
        </CardTitle>
        <CardDescription>
          Crie um backup completo dos seus dados no Google Drive
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {!isLoggedIn ? (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                ⚠️ Você precisa estar conectado ao Google Drive para criar backups manuais.
              </p>
            </div>
            <Button onClick={handleConnect} className="w-full">
              <Cloud className="w-4 h-4 mr-2" />
              Conectar ao Google Drive
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">☁️ Backup no Google Drive</h3>
              <p className="text-sm text-blue-800 mb-3">
                Este backup será salvo na pasta privada do aplicativo no seu Google Drive.
                Ele inclui todas as 16 tabelas do banco de dados.
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                <div>✅ Contas Bancárias</div>
                <div>✅ Cartões de Crédito</div>
                <div>✅ Categorias</div>
                <div>✅ Transações</div>
                <div>✅ Previsões</div>
                <div>✅ Veículos</div>
                <div>✅ Despesas de Veículos</div>
                <div>✅ Manutenções Agendadas</div>
                <div>✅ Investimentos</div>
                <div>✅ Metas Financeiras</div>
                <div>✅ Renovações</div>
                <div>✅ Despesas de Renovação</div>
                <div>✅ Fornecedores</div>
                <div>✅ Materiais</div>
                <div>✅ Rotas Simuladas</div>
                <div>✅ Viagens</div>
              </div>
            </div>

            <Button 
              onClick={handleManualBackup} 
              disabled={loading || isSaving}
              className="w-full"
              size="lg"
            >
              {loading || isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Criar Backup Manual
                </>
              )}
            </Button>

            {message && (
              <div className={`p-3 rounded-lg flex items-start gap-2 ${
                message.includes('✅') 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : message.includes('⏳')
                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {message.includes('✅') && <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
                {message.includes('❌') && <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
                {message.includes('⏳') && <Loader2 className="w-5 h-5 flex-shrink-0 mt-0.5 animate-spin" />}
                <span>{message}</span>
              </div>
            )}

            {stats && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-900 mb-2">📊 Dados salvos:</h3>
                <div className="grid grid-cols-2 gap-2 text-sm text-green-800">
                  <div>• Contas: {stats.bankAccounts}</div>
                  <div>• Cartões: {stats.creditCards}</div>
                  <div>• Categorias: {stats.categories}</div>
                  <div>• Transações: {stats.transactions}</div>
                  <div>• Previsões: {stats.forecasts}</div>
                  <div>• Veículos: {stats.vehicles}</div>
                  <div>• Desp. Veículos: {stats.vehicleExpenses}</div>
                  <div>• Manutenções: {stats.scheduledMaintenances}</div>
                  <div>• Investimentos: {stats.investments}</div>
                  <div>• Metas: {stats.financialGoals}</div>
                  <div>• Renovações: {stats.renovations}</div>
                  <div>• Desp. Renovação: {stats.renovationExpenses}</div>
                  <div>• Fornecedores: {stats.suppliers}</div>
                  <div>• Materiais: {stats.materials}</div>
                  <div>• Rotas: {stats.simulatedRoutes}</div>
                  <div>• Viagens: {stats.travels}</div>
                </div>
              </div>
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">💡 Dica</h3>
              <p className="text-sm text-gray-700">
                O backup automático salva seus dados periodicamente. Use o backup manual 
                quando quiser garantir que uma versão específica seja salva, como antes 
                de fazer mudanças importantes.
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
