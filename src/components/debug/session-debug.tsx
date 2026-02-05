"use client";

import { useSession } from 'next-auth/react';

export function SessionDebug() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div className="p-4 bg-yellow-100 text-yellow-800">Carregando sessão...</div>;
  }

  if (!session) {
    return <div className="p-4 bg-red-100 text-red-800">Nenhuma sessão ativa</div>;
  }

  return (
    <div className="p-4 bg-blue-100 text-blue-800 text-xs">
      <h3 className="font-bold mb-2">Debug da Sessão:</h3>
      <pre className="whitespace-pre-wrap">
        {JSON.stringify(session, null, 2)}
      </pre>
      <div className="mt-2">
        <strong>Role:</strong> {(session.user as any)?.role || 'undefined'}
      </div>
      <div>
        <strong>Status:</strong> {(session.user as any)?.status || 'undefined'}
      </div>
    </div>
  );
}