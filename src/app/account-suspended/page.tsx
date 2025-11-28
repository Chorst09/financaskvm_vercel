'use client';

import { useSession, signOut } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle, Mail, LogOut } from 'lucide-react';

export default function AccountSuspendedPage() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-xl font-bold text-gray-900">
            Conta Suspensa
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Olá <strong>{session?.user?.name}</strong>!
          </p>
          <p className="text-gray-600">
            Sua conta foi suspensa pelo administrador.
          </p>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Mail className="w-5 h-5 text-red-600 mr-2" />
              <span className="text-sm font-medium text-red-800">Próximos Passos</span>
            </div>
            <p className="text-sm text-red-700">
              Entre em contato com o suporte para mais informações sobre a suspensão e como reativar sua conta.
            </p>
          </div>
          <div className="space-y-2 pt-4">
            <Button variant="outline" className="w-full">
              <Mail className="w-4 h-4 mr-2" />
              Contatar Suporte
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Fazer Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
