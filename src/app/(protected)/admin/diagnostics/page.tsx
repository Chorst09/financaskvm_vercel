'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface OAuthDiagnostics {
  googleOAuth: {
    configured: boolean;
    clientId: string;
    hasSecret: boolean;
    status: 'ok' | 'error' | 'warning';
    message: string;
  };
  nextAuth: {
    configured: boolean;
    hasSecret: boolean;
    status: 'ok' | 'error' | 'warning';
    message: string;
  };
  database: {
    connected: boolean;
    status: 'ok' | 'error' | 'warning';
    message: string;
  };
  environment: {
    production: boolean;
    debugMode: boolean;
    status: 'ok' | 'error' | 'warning';
    message: string;
  };
}

export default function DiagnosticsPage() {
  const { data: session, status } = useSession();
  const [diagnostics, setDiagnostics] = useState<OAuthDiagnostics | null>(null);
  const [loading, setLoading] = useState(true);

  // Aguardar sessão carregar
  if (status === 'loading') {
    return (
      <div className="w-full px-6 py-8 space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Carregando...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Verificar se é admin
  if (!session?.user || (session?.user as any)?.role !== 'admin') {
    return (
      <div className="w-full px-6 py-8 space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-600">
              Acesso negado. Apenas administradores podem acessar esta página.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  const fetchDiagnostics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/debug/environment');
      if (response.ok) {
        const data = await response.json();
        
        // Processar dados do ambiente
        const diagnostics: OAuthDiagnostics = {
          googleOAuth: {
            configured: !!data.GOOGLE_CLIENT_ID,
            clientId: data.GOOGLE_CLIENT_ID ? data.GOOGLE_CLIENT_ID.substring(0, 20) + '...' : 'Não configurado',
            hasSecret: !!data.GOOGLE_CLIENT_SECRET,
            status: data.GOOGLE_CLIENT_ID && data.GOOGLE_CLIENT_SECRET ? 'ok' : 'error',
            message: data.GOOGLE_CLIENT_ID && data.GOOGLE_CLIENT_SECRET 
              ? 'Google OAuth configurado corretamente'
              : 'Google OAuth não está configurado',
          },
          nextAuth: {
            configured: !!data.NEXTAUTH_SECRET,
            hasSecret: !!data.NEXTAUTH_SECRET,
            status: data.NEXTAUTH_SECRET ? 'ok' : 'error',
            message: data.NEXTAUTH_SECRET
              ? 'NextAuth configurado corretamente'
              : 'NextAuth secret não está configurado',
          },
          database: {
            connected: !!data.DATABASE_URL,
            status: data.DATABASE_URL ? 'ok' : 'error',
            message: data.DATABASE_URL
              ? 'Banco de dados configurado'
              : 'Banco de dados não está configurado',
          },
          environment: {
            production: data.NODE_ENV === 'production',
            debugMode: data.DEBUG === 'true',
            status: data.NODE_ENV === 'production' ? 'ok' : 'warning',
            message: `Ambiente: ${data.NODE_ENV || 'não definido'}`,
          },
        };

        setDiagnostics(diagnostics);
      }
    } catch (error) {
      console.error('Erro ao carregar diagnósticos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok':
        return 'border-green-200 bg-green-50 dark:bg-green-950';
      case 'error':
        return 'border-red-200 bg-red-50 dark:bg-red-950';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950';
      default:
        return '';
    }
  };

  return (
    <div className="w-full px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Diagnóstico OAuth</h1>
          <p className="text-muted-foreground mt-2">
            Verifique a configuração de autenticação e variáveis de ambiente
          </p>
        </div>
        <Button onClick={fetchDiagnostics} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Carregando diagnósticos...</p>
          </CardContent>
        </Card>
      ) : diagnostics ? (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Google OAuth */}
          <Card className={`border-2 ${getStatusColor(diagnostics.googleOAuth.status)}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(diagnostics.googleOAuth.status)}
                Google OAuth
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.googleOAuth.message}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Client ID</p>
                <p className="text-sm font-mono text-muted-foreground">
                  {diagnostics.googleOAuth.clientId}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Client Secret</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.googleOAuth.hasSecret ? '✓ Configurado' : '✗ Não configurado'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* NextAuth */}
          <Card className={`border-2 ${getStatusColor(diagnostics.nextAuth.status)}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(diagnostics.nextAuth.status)}
                NextAuth
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.nextAuth.message}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Secret</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.nextAuth.hasSecret ? '✓ Configurado' : '✗ Não configurado'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Database */}
          <Card className={`border-2 ${getStatusColor(diagnostics.database.status)}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(diagnostics.database.status)}
                Banco de Dados
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.database.message}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Conexão</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.database.connected ? '✓ Conectado' : '✗ Desconectado'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Environment */}
          <Card className={`border-2 ${getStatusColor(diagnostics.environment.status)}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(diagnostics.environment.status)}
                Ambiente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.environment.message}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Modo Debug</p>
                <p className="text-sm text-muted-foreground">
                  {diagnostics.environment.debugMode ? '✓ Ativado' : '✗ Desativado'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-600">Erro ao carregar diagnósticos</p>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <CardTitle className="text-blue-800 dark:text-blue-200">
            Recomendações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
          <p>• Certifique-se de que todas as variáveis de ambiente estão configuradas</p>
          <p>• Verifique se as credenciais do Google OAuth estão corretas</p>
          <p>• Confirme que o banco de dados está acessível</p>
          <p>• Em produção, desative o modo debug</p>
        </CardContent>
      </Card>
    </div>
  );
}
