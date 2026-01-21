import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Verificar se tem token de debug
    const token = request.nextUrl.searchParams.get('token');
    const isDebugAllowed = token === 'debug-financas-zen-2025';
    
    if (!isDebugAllowed && process.env.NODE_ENV !== 'development') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Testar conexão com banco
    let dbStatus = 'error';
    let userCount = 0;
    
    try {
      const result = await prisma.$queryRaw`SELECT 1 as connected`;
      dbStatus = 'connected';
      
      const count = await prisma.user.count();
      userCount = count;
    } catch (err) {
      dbStatus = 'error: ' + (err instanceof Error ? err.message : 'unknown');
    }

    return NextResponse.json({
      env: {
        nextauth_url: process.env.NEXTAUTH_URL || 'not set',
        nextauth_secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
        database_url: process.env.DATABASE_URL ? 'set (hidden)' : 'not set',
        node_env: process.env.NODE_ENV,
        vercel: process.env.VERCEL || 'no',
      },
      google: {
        client_id: process.env.GOOGLE_CLIENT_ID ? 'set' : 'not set',
        client_secret: process.env.GOOGLE_CLIENT_SECRET ? 'set' : 'not set',
      },
      database: {
        status: dbStatus,
        user_count: userCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
