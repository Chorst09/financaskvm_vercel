import { NextRequest, NextResponse } from 'next/server';

import { queryD1One } from '@/lib/d1-client';

export async function GET(_request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  try {
    console.log('Public debug test (D1)...');

    const [userCountRow, testUser] = await Promise.all([
      queryD1One('SELECT COUNT(*) as count FROM users'),
      queryD1One(
        `SELECT id, email, role, status
         FROM users
         WHERE LOWER(email) = LOWER(?)
         LIMIT 1`,
        ['chorstconsult@gmail.com']
      ),
    ]);

    const userCount = Number(userCountRow?.count || 0);

    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      database: {
        connected: true,
        userCount,
        testUserExists: !!testUser,
        testUser,
      },
      env: {
        nextauth_url: process.env.NEXTAUTH_URL || 'not set',
        nextauth_secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
        database_url: process.env.DATABASE_URL ? 'set' : 'not set',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Public debug error (D1):', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        environment: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
