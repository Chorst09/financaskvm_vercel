'use client';

import { useSession, signOut } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Mail, LogOut } from 'lucide-react';

export default function PendingApprovalPage() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
          <CardTitle className="text-xl font-bold text-gray-900">
            Conta Pendente de Aprovação
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Olá <strong>{session?.user?.name}</strong>!
          </p>
          <p className="text-gray-600">
            Sua conta foi criada com sucesso e está aguardando validação do administrador.
          </p>
          <p className="text-gray-600">
            Após a aprovação, o acesso será liberado conforme sua modalidade (trial ou plano pago).
          </p>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-center mb-2">
              <Clock className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">Aguardando Liberação</span>
            </div>
            <p className="text-sm text-green-700">
              Se for trial, o período gratuito começa após aprovação. Se for plano pago, o acesso depende da confirmação do pagamento.
            </p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-center mb-2">
              <Mail className="w-5 h-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">Próximos Passos</span>
            </div>
            <p className="text-sm text-blue-700">
              Você receberá um email quando sua conta for aprovada. 
              Isso geralmente acontece em até 24 horas.
            </p>
          </div>
          <div className="pt-4">
            <Button 
              variant="outline" 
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
