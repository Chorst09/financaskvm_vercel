import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testing production environment...');
    
    // Test database connection
    const userCount = await prisma.user.count();
    const cardCount = await prisma.creditCard.count();
    
    // Test Prisma Client generation
    const prismaVersion = await prisma.$queryRaw`SELECT version()`;
    
    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      database: {
        connected: true,
        userCount,
        cardCount,
        version: prismaVersion
      },
      timestamp: new Date().toISOString(),
      nextjsVersion: process.version
    });

  } catch (error) {
    console.error('❌ Production test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}