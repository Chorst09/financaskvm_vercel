import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const nextAuthUrl = process.env.NEXTAUTH_URL?.trim();
    
    if (!clientId || !clientSecret || !nextAuthUrl) {
      return NextResponse.json({
        status: 'error',
        message: 'Credenciais não configuradas',
        missing: {
          clientId: !clientId,
          clientSecret: !clientSecret,
          nextAuthUrl: !nextAuthUrl
        }
      });
    }

    // Construir URL de autorização do Google
    const redirectUri = `${nextAuthUrl}/api/auth/callback/google`;
    const scope = 'openid email profile';
    const responseType = 'code';
    const accessType = 'offline';
    const prompt = 'consent';

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', scope);
    authUrl.searchParams.set('response_type', responseType);
    authUrl.searchParams.set('access_type', accessType);
    authUrl.searchParams.set('prompt', prompt);
    authUrl.searchParams.set('state', 'test-state-123');

    return NextResponse.json({
      status: 'ready',
      message: 'Configuração OAuth válida',
      config: {
        clientId: clientId.substring(0, 20) + '...',
        clientSecretLength: clientSecret.length,
        redirectUri,
        nextAuthUrl
      },
      testAuthUrl: authUrl.toString(),
      instructions: {
        step1: 'Verificar se as URLs estão configuradas no Google Console',
        step2: 'Aguardar 5-10 minutos após configurar',
        step3: 'Testar login novamente',
        googleConsole: 'https://console.cloud.google.com/apis/credentials'
      },
      requiredUrls: {
        authorizedOrigins: [nextAuthUrl],
        redirectUris: [redirectUri]
      }
    });

  } catch (error) {
    console.error('Erro no teste OAuth:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown'
      },
      { status: 500 }
    );
  }
}