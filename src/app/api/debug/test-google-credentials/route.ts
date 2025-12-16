import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      return NextResponse.json({
        status: 'error',
        message: 'Credenciais Google não configuradas',
        clientId: !!clientId,
        clientSecret: !!clientSecret
      });
    }

    // Testar se as credenciais são válidas fazendo uma requisição simples
    try {
      const testUrl = `https://oauth2.googleapis.com/tokeninfo?client_id=${clientId}`;
      const response = await fetch(testUrl);
      
      if (response.status === 400) {
        // Client ID inválido
        return NextResponse.json({
          status: 'invalid_client_id',
          message: 'Client ID inválido ou não existe',
          clientId: clientId.substring(0, 20) + '...',
          recommendation: 'Verificar se o Client ID está correto no Google Console'
        });
      }
      
      // Se chegou aqui, o Client ID é válido
      // Não podemos testar o Client Secret sem fazer OAuth completo
      return NextResponse.json({
        status: 'client_id_valid',
        message: 'Client ID é válido. Client Secret precisa ser testado via OAuth.',
        clientId: clientId.substring(0, 20) + '...',
        clientSecretLength: clientSecret.length,
        nextSteps: [
          '1. Regenerar Client Secret no Google Console',
          '2. Atualizar GOOGLE_CLIENT_SECRET no Vercel',
          '3. Fazer novo deploy',
          '4. Testar login novamente'
        ]
      });
      
    } catch (error) {
      return NextResponse.json({
        status: 'network_error',
        message: 'Erro ao conectar com Google APIs',
        error: error instanceof Error ? error.message : 'unknown'
      });
    }

  } catch (error) {
    console.error('Erro no teste de credenciais:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown'
      },
      { status: 500 }
    );
  }
}