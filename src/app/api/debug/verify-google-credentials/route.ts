import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    
    if (!googleClientId || !googleClientSecret) {
      return NextResponse.json({
        error: 'Credenciais não configuradas',
        details: {
          hasClientId: !!googleClientId,
          hasClientSecret: !!googleClientSecret
        }
      }, { status: 400 });
    }

    // Tentar fazer uma requisição para verificar se as credenciais são válidas
    try {
      const tokenUrl = 'https://oauth2.googleapis.com/token';
      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: googleClientId,
          client_secret: googleClientSecret,
          grant_type: 'client_credentials',
          scope: 'https://www.googleapis.com/auth/userinfo.email'
        })
      });

      const result = await response.text();
      
      return NextResponse.json({
        status: response.ok ? 'valid' : 'invalid',
        httpStatus: response.status,
        clientIdPrefix: googleClientId.substring(0, 20) + '...',
        clientSecretLength: googleClientSecret.length,
        response: result,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      return NextResponse.json({
        error: 'Erro ao verificar credenciais',
        details: error instanceof Error ? error.message : 'unknown',
        clientIdPrefix: googleClientId.substring(0, 20) + '...',
        clientSecretLength: googleClientSecret.length,
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erro no debug das credenciais Google:', error);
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