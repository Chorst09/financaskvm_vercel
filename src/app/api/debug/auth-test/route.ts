import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testing auth and database...');
    
    // Test database connection
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        status: true
      },
      take: 5
    });
    
    return NextResponse.json({
      success: true,
      environment: process.env.NODE_ENV,
      database: {
        connected: true,
        userCount: users.length,
        users: users
      },
      env: {
        nextauth_url: process.env.NEXTAUTH_URL || 'not set',
        nextauth_secret: process.env.NEXTAUTH_SECRET ? 'set' : 'not set',
        database_url: process.env.DATABASE_URL ? 'set' : 'not set'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Auth test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    
    console.log('🔍 Testing login for:', email);
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        role: true,
        status: true
      }
    });
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found',
        email
      }, { status: 404 });
    }
    
    // Test password (basic check)
    const bcrypt = require('bcryptjs');
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status
      },
      passwordValid: isValidPassword
    });

  } catch (error) {
    console.error('❌ Login test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}