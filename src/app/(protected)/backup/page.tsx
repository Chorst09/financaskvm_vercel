"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload, Database, Shield, Calendar, AlertTriangle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { GoogleDriveManualBackup } from '@/components/backup/google-drive-manual-backup';

export default function BackupPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [importStats, setImportStats] = useState<any>(null);
  const [clearExisting, setClearExisting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      setLoading(true);
      setMessage('Exportando dados...');
      setImportStats(null);

      const response = await fetch('/api/backup/export');
      
      if (!response.ok) {
        throw new Error('Erro ao exportar backup');
      }

      // Criar blob e fazer download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-financaszen-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setMessage('✅ Backup exportado com sucesso!');
    } catch (error: any) {
      setMessage(`❌ Erro: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setMessage('Importando dados...');
      setImportStats(null);

      // Ler arquivo
      const text = await file.text();
      const backupData = JSON.parse(text);

      // Validar estrutura básica
      if (!backupData.data) {
        throw new Error('Arquivo de backup inválido');
      }

      // Enviar para API
      const response = await fetch('/api/backup/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: backupData.data,
          clearExisting
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || 'Erro ao importar backup');
      }

      const result = await response.json();
      setImportStats(result.stats);
      setMessage('✅ Backup importado com sucesso!');
      
      // Recarregar página após 2 segundos para atualizar dados
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error: any) {
      setMessage(`❌ Erro: ${error.message}`);
      setImportStats(null);
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">💾 Backup e Restauração</h1>
          <p className="text-gray-600">
            Faça backup dos seus dados e restaure quando necessário
          </p>
        </div>

        {/* Exportar Backup */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Exportar Backup
            </CardTitle>
            <CardDescription>
              Baixe todos os seus dados em formato JSON
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">📦 O que será exportado:</h3>
              <div className="grid grid-cols-2 gap-2">
                <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                  <li>Contas Bancárias</li>
                  <li>Cartões de Crédito</li>
                  <li>Categorias</li>
                  <li>Transações</li>
                  <li>Previsões</li>
                  <li>Veículos</li>
                  <li>Despesas de Veículos</li>
                  <li>Manutenções Agendadas</li>
                </ul>
                <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                  <li>Investimentos</li>
                  <li>Metas Financeiras</li>
                  <li>Renovações</li>
                  <li>Despesas de Renovação</li>
                  <li>Fornecedores</li>
                  <li>Materiais</li>
                  <li>Rotas Simuladas</li>
                  <li>Viagens</li>
                </ul>
              </div>
            </div>

            <Button 
              onClick={handleExport} 
              disabled={loading}
              className="w-full"
              size="lg"
            >
              <Download className="w-4 h-4 mr-2" />
              {loading ? 'Exportando...' : 'Baixar Backup Completo'}
            </Button>

            {message && (
              <div className={`p-3 rounded-lg ${
                message.includes('✅') 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {message}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Importar Backup */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Restaurar Backup
            </CardTitle>
            <CardDescription>
              Restaure seus dados de um arquivo de backup
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-2">
                  <p className="text-sm text-yellow-800 font-semibold">
                    ⚠️ Atenção ao importar backup
                  </p>
                  <p className="text-sm text-yellow-700">
                    Por padrão, os dados do backup serão <strong>mesclados</strong> com seus dados atuais.
                    Se você marcar a opção abaixo, todos os dados atuais serão <strong>substituídos</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Checkbox 
                id="clearExisting" 
                checked={clearExisting}
                onCheckedChange={(checked) => setClearExisting(checked as boolean)}
              />
              <Label 
                htmlFor="clearExisting" 
                className="text-sm cursor-pointer"
              >
                Limpar dados existentes antes de importar (substituir tudo)
              </Label>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />

            <Button 
              onClick={handleImportClick}
              disabled={loading}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Upload className="w-4 h-4 mr-2" />
              {loading ? 'Importando...' : 'Selecionar Arquivo de Backup'}
            </Button>

            {importStats && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-900 mb-2">✅ Dados importados:</h3>
                <div className="grid grid-cols-2 gap-2 text-sm text-green-800">
                  <div>• Contas: {importStats.bankAccounts}</div>
                  <div>• Cartões: {importStats.creditCards}</div>
                  <div>• Categorias: {importStats.categories}</div>
                  <div>• Transações: {importStats.transactions}</div>
                  <div>• Previsões: {importStats.forecasts}</div>
                  <div>• Veículos: {importStats.vehicles}</div>
                  <div>• Desp. Veículos: {importStats.vehicleExpenses}</div>
                  <div>• Manutenções: {importStats.scheduledMaintenances}</div>
                  <div>• Investimentos: {importStats.investments}</div>
                  <div>• Metas: {importStats.financialGoals}</div>
                  <div>• Renovações: {importStats.renovations}</div>
                  <div>• Desp. Renovação: {importStats.renovationExpenses}</div>
                  <div>• Fornecedores: {importStats.suppliers}</div>
                  <div>• Materiais: {importStats.materials}</div>
                  <div>• Rotas: {importStats.simulatedRoutes}</div>
                  <div>• Viagens: {importStats.travels}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Google Drive Manual Backup */}
        <GoogleDriveManualBackup />

        {/* Recomendações */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Recomendações de Backup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Frequência</h4>
                  <p className="text-sm text-gray-600">
                    Faça backup semanalmente ou após mudanças importantes
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Armazenamento</h4>
                  <p className="text-sm text-gray-600">
                    Guarde os backups em local seguro (Google Drive, Dropbox, etc)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Segurança</h4>
                  <p className="text-sm text-gray-600">
                    Os backups contêm dados sensíveis. Mantenha-os protegidos.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>💡 Dica:</strong> Configure lembretes mensais para fazer backup dos seus dados.
              </p>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
