import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testing credit cards publicly...');
    
    // Test database connection
    const cardCount = await prisma.creditCard.count();
    
    // Get sample cards (without sensitive data)
    const cards = await prisma.creditCard.findMany({
      select: {
        id: true,
        name: true,
        cardNumber: true,
        limit: true,
        dueDay: true,
        closingDay: true,
        userId: true
      },
      take: 5
    });
    
    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      database: {
        connected: true,
        cardCount,
        sampleCards: cards
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Public cards test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}