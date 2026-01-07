import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debug público - verificando configuração...');
    
    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      nextauth: {
        url: process.env.NEXTAUTH_URL || 'not set',
        secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
      },
      database: {
        url: process.env.DATABASE_URL ? 'set' : 'not set',
      },
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ? 'set' : 'not set',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'set' : 'not set',
      },
      timestamp: new Date().toISOString(),
      requestUrl: request.url,
      headers: {
        host: request.headers.get('host'),
        'user-agent': request.headers.get('user-agent'),
      }
    });

  } catch (error) {
    console.error('❌ Erro no debug público:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}