import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Public debug test...');
    
    // Test database connection
    const userCount = await prisma.user.count();
    
    // Test specific user
    const testUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        role: true,
        status: true
      }
    });
    
    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      database: {
        connected: true,
        userCount,
        testUserExists: !!testUser,
        testUser: testUser
      },
      env: {
        nextauth_url: process.env.NEXTAUTH_URL || 'not set',
        nextauth_secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
        database_url: process.env.DATABASE_URL ? 'set' : 'not set'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Public debug error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}