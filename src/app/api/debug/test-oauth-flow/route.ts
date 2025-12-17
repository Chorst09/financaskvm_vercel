import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    
    // Verificar se todas as variáveis estão presentes
    if (!googleClientId || !googleClientSecret || !nextAuthUrl) {
      return NextResponse.json({
        error: 'Variáveis de ambiente faltando',
        details: {
          hasClientId: !!googleClientId,
          hasClientSecret: !!googleClientSecret,
          hasNextAuthUrl: !!nextAuthUrl
        }
      }, { status: 400 });
    }

    // Construir URL de autorização do Google
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', googleClientId);
    authUrl.searchParams.set('redirect_uri', `${nextAuthUrl}/api/auth/callback/google`);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile https://www.googleapis.com/auth/drive.appdata');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', 'test-state-123');

    // Testar se conseguimos fazer uma requisição para o Google
    try {
      const testResponse = await fetch('https://accounts.google.com/.well-known/openid_configuration');
      const wellKnown = await testResponse.json();
      
      return NextResponse.json({
        status: 'success',
        environment: process.env.NODE_ENV,
        credentials: {
          clientIdPrefix: googleClientId.substring(0, 20) + '...',
          clientSecretLength: googleClientSecret.length,
          nextAuthUrl: nextAuthUrl
        },
        authUrl: authUrl.toString(),
        googleWellKnown: {
          authorization_endpoint: wellKnown.authorization_endpoint,
          token_endpoint: wellKnown.token_endpoint
        },
        redirectUri: `${nextAuthUrl}/api/auth/callback/google`,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      return NextResponse.json({
        error: 'Erro ao conectar com Google',
        details: error instanceof Error ? error.message : 'unknown',
        credentials: {
          clientIdPrefix: googleClientId.substring(0, 20) + '...',
          clientSecretLength: googleClientSecret.length,
          nextAuthUrl: nextAuthUrl
        },
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erro no teste do OAuth flow:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}