"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload, Database, Shield, Calendar } from 'lucide-react';

export default function BackupPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleExport = async () => {
    try {
      setLoading(true);
      setMessage('Exportando dados...');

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

  const handleImport = () => {
    window.location.href = '/migrate';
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
              <ul className="list-disc list-inside space-y-1 text-blue-800">
                <li>Contas Bancárias</li>
                <li>Cartões de Crédito</li>
                <li>Veículos</li>
                <li>Previsões</li>
                <li>Transações</li>
                <li>Despesas de Veículos</li>
                <li>Categorias</li>
              </ul>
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
          <CardContent>
            <Button 
              onClick={handleImport}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Upload className="w-4 h-4 mr-2" />
              Ir para Restauração
            </Button>
          </CardContent>
        </Card>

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
