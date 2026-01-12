'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  if (!session) {
    return null;
  }

  return (
    <div className="w-full p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Contas Bancárias</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Gerencie suas contas</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Página Temporariamente em Manutenção</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Esta página está sendo corrigida. Por favor, tente novamente em alguns minutos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}