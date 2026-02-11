'use client';

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export default function DebugSessionPage() {
  const { data: session, status, update } = useSession();

  const handleRefresh = async () => {
    await update();
  };

  return (
    <div className="w-full px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Debug Session</h1>
          <p className="text-muted-foreground mt-2">
            Informações da sessão atual
          </p>
        </div>
        <Button onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar Sessão
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p><strong>Status:</strong> {status}</p>
            <p><strong>Sessão Existe:</strong> {session ? 'Sim' : 'Não'}</p>
          </div>
        </CardContent>
      </Card>

      {session && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Usuário</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>ID:</strong> {(session.user as any)?.id || 'N/A'}</p>
                <p><strong>Email:</strong> {session.user?.email || 'N/A'}</p>
                <p><strong>Nome:</strong> {session.user?.name || 'N/A'}</p>
                <p><strong>Role:</strong> <span className="font-bold text-blue-600">{(session.user as any)?.role || 'N/A'}</span></p>
                <p><strong>Status:</strong> {(session.user as any)?.status || 'N/A'}</p>
                <p><strong>License Status:</strong> {(session.user as any)?.licenseStatus || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>JSON Completo</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 dark:bg-gray-800/50 p-4 rounded overflow-auto text-sm">
                {JSON.stringify(session, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
