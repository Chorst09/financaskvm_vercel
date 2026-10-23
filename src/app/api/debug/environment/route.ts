import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';

function parseDatabaseUrl(raw?: string) {
  if (!raw) {
    return { configured: false as const };
  }

  try {
    const url = new URL(raw);
    const dbName = url.pathname?.replace(/^\//, '') || undefined;
    const sslmode = url.searchParams.get('sslmode') || undefined;
    const port =
      url.port ||
      (url.protocol.startsWith('postgres') ? '5432' : undefined);

    return {
      configured: true as const,
      host: url.hostname || undefined,
      port,
      database: dbName,
      sslmode,
    };
  } catch {
    // Best-effort host extraction without leaking user/password.
    const at = raw.lastIndexOf('@');
    let hostHint: string | undefined;
    if (at !== -1) {
      hostHint = raw.slice(at + 1).split('/')[0] || undefined;
    } else {
      const m = raw.match(/^[a-z]+:\/\/([^/]+)/i);
      if (m?.[1]) {
        hostHint = m[1].includes('@') ? m[1].split('@').pop() : m[1];
      }
    }

    return {
      configured: true as const,
      hostHint,
      parseError: true as const,
    };
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Só permitir para usuários logados
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const userRole = (session.user as any)?.role || 'user';
    if (userRole !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const envInfo = {
      NODE_ENV: process.env.NODE_ENV,
      NEXTAUTH_URL: process.env.NEXTAUTH_URL,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? '***SET***' : 'NOT_SET',
      DATABASE_URL: process.env.DATABASE_URL ? '***SET***' : 'NOT_SET',
      DATABASE: parseDatabaseUrl(process.env.DATABASE_URL),
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'NOT_SET',
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ? '***SET***' : 'NOT_SET',
      DEBUG: process.env.DEBUG || 'false',
      timestamp: new Date().toISOString(),
      userRole,
      userId: session.user.id || 'undefined',
      userEmail: session.user.email || 'undefined'
    };

    return NextResponse.json(envInfo);
  } catch (error) {
    console.error('❌ Erro ao verificar environment:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
