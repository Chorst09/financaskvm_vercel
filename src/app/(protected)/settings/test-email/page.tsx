"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Mail, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function TestEmailPage() {
  const { data: session } = useSession();
  const [email, setEmail] = React.useState('');
  const [testing, setTesting] = React.useState(false);
  const [testingInvite, setTestingInvite] = React.useState(false);
  const [result, setResult] = React.useState<{
    success: boolean;
    message: string;
    configured: boolean;
    error?: string;
  } | null>(null);

  React.useEffect(() => {
    if (session?.user?.email) {
      setEmail(session.user.email);
    }
  }, [session]);

  const handleTestEmail = async () => {
    try {
      setTesting(true);
      setResult(null);

      const response = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toEmail: email })
      });

      const data = await response.json();
      setResult(data);

    } catch (error) {
      console.error('Erro ao testar email:', error);
      setResult({
        success: false,
        message: 'Erro ao testar email',
        configured: false,
        error: 'Erro de conexão'
      });
    } finally {
      setTesting(false);
    }
  };

  const handleTestInviteEmail = async () => {
    try {
      setTestingInvite(true);
      setResult(null);

      const response = await fetch('/api/shared-access/test-invite-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      setResult(data);

    } catch (error) {
      console.error('Erro ao testar email de convite:', error);
      setResult({
        success: false,
        message: 'Erro ao testar email de convite',
        configured: false,
        error: 'Erro de conexão'
      });
    } finally {
      setTestingInvite(false);
    }
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Mail className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          Teste de Email
        </h1>
        <p className="text-muted-foreground mt-1">
          Verifique se o sistema de envio de emails está funcionando
        </p>
      </div>

      {/* Informações */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Sobre este teste</AlertTitle>
        <AlertDescription>
          Este teste verifica se a configuração do Resend está correta e se os emails
          estão sendo enviados. Um email de teste será enviado para o endereço especificado.
        </AlertDescription>
      </Alert>

      {/* Formulário */}
      <Card>
        <CardHeader>
          <CardTitle>Enviar Email de Teste</CardTitle>
          <CardDescription>
            Digite o email para onde deseja enviar o teste
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email de Destino</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Por padrão, será enviado para o seu email cadastrado
            </p>
          </div>

          <Button
            onClick={handleTestEmail}
            disabled={testing || !email}
            className="w-full sm:w-auto"
          >
            {testing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Enviar Email de Teste
              </>
            )}
          </Button>

          <Button
            onClick={handleTestInviteEmail}
            disabled={testingInvite || !email}
            variant="secondary"
            className="w-full sm:w-auto"
          >
            {testingInvite ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Testar Email de Convite
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Resultado */}
      {result && (
        <Card className={result.success ? 'border-green-500' : 'border-red-500'}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.success ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Sucesso!
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  Erro
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className={result.success ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'}>
              <AlertDescription className={result.success ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}>
                {result.message}
              </AlertDescription>
            </Alert>

            {/* Detalhes da Configuração */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-sm">Detalhes da Configuração:</h4>
              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">RESEND_API_KEY configurada:</span>
                  <span className={result.configured ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                    {result.configured ? '✅ Sim' : '❌ Não'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status do envio:</span>
                  <span className={result.success ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                    {result.success ? '✅ Enviado' : '❌ Falhou'}
                  </span>
                </div>
              </div>
            </div>

            {/* Instruções em caso de erro */}
            {!result.success && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <h4 className="font-semibold text-sm mb-2 text-yellow-800 dark:text-yellow-200">
                  Como resolver:
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-800 dark:text-yellow-200">
                  {!result.configured ? (
                    <>
                      <li>Acesse o Resend: <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="underline">resend.com</a></li>
                      <li>Crie uma conta ou faça login</li>
                      <li>Vá em "API Keys" e crie uma nova chave</li>
                      <li>Copie a chave (começa com "re_")</li>
                      <li>No Vercel, vá em Settings → Environment Variables</li>
                      <li>Adicione: RESEND_API_KEY = sua_chave</li>
                      <li>Faça um novo deploy</li>
                    </>
                  ) : (
                    <>
                      <li>Verifique se a RESEND_API_KEY está correta</li>
                      <li>Certifique-se de que não há espaços extras na chave</li>
                      <li>Tente recriar a API Key no Resend</li>
                      <li>Verifique os logs do Vercel para mais detalhes</li>
                    </>
                  )}
                </ol>
              </div>
            )}

            {/* Instruções em caso de sucesso */}
            {result.success && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="font-semibold text-sm mb-2 text-green-800 dark:text-green-200">
                  ✅ Tudo funcionando!
                </h4>
                <p className="text-sm text-green-800 dark:text-green-200">
                  O sistema de emails está configurado corretamente. Os emails de compartilhamento
                  de acesso serão enviados automaticamente quando você convidar alguém.
                </p>
                <p className="text-sm text-green-800 dark:text-green-200 mt-2">
                  <strong>Próximos passos:</strong>
                </p>
                <ul className="list-disc list-inside text-sm text-green-800 dark:text-green-200 mt-1">
                  <li>Verifique sua caixa de entrada</li>
                  <li>Se não recebeu, verifique a pasta de spam</li>
                  <li>Agora você pode convidar pessoas para acessar suas finanças</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Informações Adicionais */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informações sobre o Sistema de Emails</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Quando os emails são enviados?</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>Quando você convida alguém para acessar suas finanças</li>
              <li>Quando alguém aceita seu convite</li>
              <li>Quando você revoga o acesso de alguém</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2">Plano Gratuito do Resend:</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>100 emails por dia</li>
              <li>3.000 emails por mês</li>
              <li>Sem necessidade de cartão de crédito</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2">Links Úteis:</h4>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>
                <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Resend - Criar conta
                </a>
              </li>
              <li>
                <a href="https://resend.com/docs" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Documentação do Resend
                </a>
              </li>
              <li>
                <a href="https://resend.com/emails" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Dashboard - Ver emails enviados
                </a>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
