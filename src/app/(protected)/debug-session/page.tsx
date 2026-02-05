"use client";

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';

export default function DebugSessionPage() {
  const { data: session, status, update } = useSession();

  const handleRefreshSession = async () => {
    await update();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Debug da Sessão</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Status da Sessão</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <strong>Status:</strong> {status}
            </div>
            
            {session ? (
              <div className="space-y-2">
                <div>
                  <strong>Email:</strong> {session.user?.email}
                </div>
                <div>
                  <strong>Nome:</strong> {session.user?.name}
                </div>
                <div>
                  <strong>ID:</strong> {(session.user as any)?.id}
                </div>
                <div>
                  <strong>Role:</strong> {(session.user as any)?.role || 'undefined'}
                </div>
                <div>
                  <strong>Status:</strong> {(session.user as any)?.status || 'undefined'}
                </div>
                <div>
                  <strong>License Status:</strong> {(session.user as any)?.licenseStatus || 'undefined'}
                </div>
                <div>
                  <strong>Google Drive:</strong> {(session.user as any)?.googleDriveConnected ? 'Conectado' : 'Não conectado'}
                </div>
              </div>
            ) : (
              <div>Nenhuma sessão ativa</div>
            )}
            
            <div className="mt-4">
              <strong>Sessão Completa:</strong>
              <pre className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto">
                {JSON.stringify(session, null, 2)}
              </pre>
            </div>
            
            <div className="flex gap-2 mt-4">
              <Button onClick={handleRefreshSession}>
                Atualizar Sessão
              </Button>
              {session && (
                <Button variant="destructive" onClick={() => signOut()}>
                  Fazer Logout
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Teste do Menu Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div>
              <strong>Usuário é admin?</strong> {(session?.user as any)?.role === 'admin' ? '✅ SIM' : '❌ NÃO'}
            </div>
            <div>
              <strong>Menu deve aparecer?</strong> {session?.user && (session.user as any)?.role === 'admin' ? '✅ SIM' : '❌ NÃO'}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}