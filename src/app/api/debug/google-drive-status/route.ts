import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    
    // Verificar se as credenciais estão configuradas
    const hasCredentials = !!(googleApiKey && googleClientId);
    
    let driveApiStatus = 'unknown';
    let driveApiError = null;
    
    if (hasCredentials) {
      try {
        // Testar se a API do Google Drive está habilitada
        const testUrl = `https://www.googleapis.com/drive/v3/about?fields=user&key=${googleApiKey}`;
        const response = await fetch(testUrl);
        
        if (response.ok) {
          driveApiStatus = 'enabled';
        } else {
          const errorData = await response.json();
          driveApiStatus = 'disabled';
          driveApiError = errorData.error?.message || 'API não habilitada';
        }
      } catch (error) {
        driveApiStatus = 'error';
        driveApiError = error instanceof Error ? error.message : 'Erro desconhecido';
      }
    }
    
    return NextResponse.json({
      status: 'success',
      credentials: {
        hasApiKey: !!googleApiKey,
        hasClientId: !!googleClientId,
        apiKeyPrefix: googleApiKey ? `${googleApiKey.substring(0, 10)}...` : null,
        clientIdPrefix: googleClientId ? `${googleClientId.substring(0, 20)}...` : null
      },
      driveApi: {
        status: driveApiStatus,
        error: driveApiError,
        enabled: driveApiStatus === 'enabled'
      },
      instructions: {
        enableApi: 'https://console.cloud.google.com/apis/library/drive.googleapis.com',
        credentials: 'https://console.cloud.google.com/apis/credentials'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no debug do Google Drive:', error);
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