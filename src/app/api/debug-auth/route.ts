import { NextRequest, NextResponse } from 'next/server';

import { queryD1One } from '@/lib/d1-client';

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const debugToken = process.env.DEBUG_AUTH_TOKEN;
    const isDebugAllowed = Boolean(debugToken && token && token === debugToken);

    if (!isDebugAllowed && process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    let dbStatus = 'error';
    let userCount = 0;

    try {
      await queryD1One('SELECT 1 as connected');
      dbStatus = 'connected';

      const countRow = await queryD1One('SELECT COUNT(*) as count FROM users');
      userCount = Number(countRow?.count || 0);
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
  }
}
