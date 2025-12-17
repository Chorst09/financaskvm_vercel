import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Verificar variáveis de ambiente do Google OAuth
    const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    const nextAuthUrl = process.env.NEXTAUTH_URL?.trim(); // Limpar quebras de linha
    const nextAuthSecret = process.env.NEXTAUTH_SECRET?.trim();

    // Construir URL de callback esperada
    const expectedCallbackUrl = `${nextAuthUrl}/api/auth/callback/google`;

    // Verificar se todas as variáveis estão configuradas
    const config = {
      environment: process.env.NODE_ENV,
      vercel: process.env.VERCEL === '1',
      googleClientId: {
        configured: !!googleClientId,
        value: googleClientId ? `${googleClientId.substring(0, 20)}...` : 'não configurado'
      },
      googleClientSecret: {
        configured: !!googleClientSecret,
        length: googleClientSecret?.length || 0
      },
      nextAuthUrl: {
        configured: !!nextAuthUrl,
        value: nextAuthUrl || 'não configurado'
      },
      nextAuthSecret: {
        configured: !!nextAuthSecret,
        length: nextAuthSecret?.length || 0
      },
      expectedCallbackUrl,
      currentUrl: request.url,
      headers: {
        host: request.headers.get('host'),
        'x-forwarded-proto': request.headers.get('x-forwarded-proto'),
        'x-forwarded-host': request.headers.get('x-forwarded-host')
      }
    };

    // Verificar se a configuração está completa
    const isConfigured = !!(
      googleClientId && 
      googleClientSecret && 
      nextAuthUrl && 
      nextAuthSecret
    );

    // Gerar URL de teste do Google OAuth
    const testUrl = isConfigured ? 
      `${nextAuthUrl}/api/auth/signin/google` : 
      'Configuração incompleta';

    return NextResponse.json({
      status: isConfigured ? 'configured' : 'incomplete',
      config,
      testUrl,
      instructions: {
        googleConsole: 'https://console.cloud.google.com/apis/credentials',
        requiredUrls: {
          authorizedOrigins: [nextAuthUrl],
          redirectUris: [expectedCallbackUrl]
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no debug do Google OAuth:', error);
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