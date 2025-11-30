'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleOAuthDiagnostic } from '@/components/settings/google-oauth-diagnostic';

export default function AdminDiagnosticsPage() {
  const [originUrl, setOriginUrl] = useState('Carregando...');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'Não definido';

  return (
    <div className="w-full p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Diagnóstico do Sistema</h1>
        <p className="text-muted-foreground">Informações de debug e configuração do Google OAuth</p>
      </div>

      <GoogleOAuthDiagnostic />

      <Card>
        <CardHeader>
          <CardTitle>Informações de Debug (OAuth)</CardTitle>
          <CardDescription>
            Use esta informação para configurar corretamente as credenciais no Google Cloud Console.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="origin-url">URL de Origem do Aplicativo</Label>
              <Input id="origin-url" readOnly value={originUrl} />
              <p className="text-sm text-muted-foreground">
                Se você encontrar o erro "redirect_uri_mismatch", copie esta URL e cole-a EXATAMENTE
                como está nos campos <strong>"Origens JavaScript autorizadas"</strong> E{' '}
                <strong>"URIs de redirecionamento autorizados"</strong> nas suas credenciais do Google
                Cloud.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-id">Client ID Sendo Usado</Label>
              <Input id="client-id" readOnly value={googleClientId} />
              <p className="text-sm text-muted-foreground">
                Se você encontrar o erro "invalid_client", confirme se este valor corresponde EXATAMENTE
                ao "ID do cliente" nas suas credenciais do Google Cloud. Se estiver "Não definido",
                verifique seu arquivo <strong>.env.local</strong> (desenvolvimento) ou as variáveis de
                ambiente da sua hospedagem (produção).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
