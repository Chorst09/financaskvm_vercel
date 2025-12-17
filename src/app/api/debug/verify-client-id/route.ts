import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    
    if (!clientId) {
      return NextResponse.json({
        status: 'error',
        message: 'GOOGLE_CLIENT_ID não configurado'
      });
    }

    // Testar se o Client ID é válido fazendo uma requisição direta
    const testUrl = `https://accounts.google.com/.well-known/openid_configuration`;
    
    try {
      const response = await fetch(testUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const config = await response.json();
      
      // Testar se o client_id é válido usando o endpoint de autorização
      const authUrl = new URL(config.authorization_endpoint);
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid email');
      authUrl.searchParams.set('redirect_uri', 'https://financas-neon.vercel.app/api/auth/callback/google');
      
      return NextResponse.json({
        status: 'testing',
        clientId: clientId,
        clientIdLength: clientId.length,
        testAuthUrl: authUrl.toString(),
        message: 'Client ID configurado. Teste a URL de autorização.',
        instructions: [
          '1. Copie a testAuthUrl abaixo',
          '2. Cole no navegador',
          '3. Se abrir a tela do Google (mesmo com erro), o Client ID é válido',
          '4. Se der erro 400, o Client ID está inválido'
        ],
        troubleshooting: {
          possibleIssues: [
            'Client ID foi criado há pouco tempo (aguardar 10-15 min)',
            'URLs não configuradas no Google Console',
            'API Identity Toolkit não habilitada ou ainda propagando',
            'Projeto Google Cloud com problemas'
          ]
        }
      });
      
    } catch (error) {
      return NextResponse.json({
        status: 'network_error',
        message: 'Erro ao conectar com Google',
        error: error instanceof Error ? error.message : 'unknown'
      });
    }

  } catch (error) {
    console.error('Erro na verificação:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown'
      },
      { status: 500 }
    );
  }
}