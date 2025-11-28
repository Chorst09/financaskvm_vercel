'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  const errorMessages: Record<string, string> = {
    Callback: 'Erro ao processar callback de autenticação',
    OAuthSignin: 'Erro ao iniciar login com OAuth',
    OAuthCallback: 'Erro ao processar callback do OAuth',
    OAuthCreateAccount: 'Erro ao criar conta com OAuth',
    EmailCreateAccount: 'Erro ao criar conta com email',
    OAuthAccountNotLinked: 'Email já está associado a outra conta',
    EmailSignInError: 'Erro ao fazer login com email',
    CredentialsSignin: 'Email ou senha inválidos',
    SessionCallback: 'Erro ao processar sessão',
    default: 'Erro ao fazer login',
  };

  const message = errorMessages[error as string] || errorMessages.default;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <CardTitle className="text-2xl text-red-600">Erro de Autenticação</CardTitle>
          </div>
          <CardDescription>Ocorreu um erro ao fazer login</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {message}
          </div>

          <div className="space-y-2">
            <Link href="/auth/signin" className="block">
              <Button className="w-full">Tentar Novamente</Button>
            </Link>
            <Link href="/" className="block">
              <Button variant="outline" className="w-full">
                Voltar para Home
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AuthError() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    }>
      <AuthErrorContent />
    </Suspense>
  );
}
