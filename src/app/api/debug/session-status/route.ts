import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({
      status: 'success',
      session: {
        exists: !!session,
        user: session?.user ? {
          id: (session.user as any).id,
          email: session.user.email,
          name: session.user.name,
          role: (session.user as any).role,
          status: (session.user as any).status,
          licenseStatus: (session.user as any).licenseStatus,
          googleDriveConnected: (session.user as any).googleDriveConnected,
          isGoogleLogin: (session.user as any).isGoogleLogin
        } : null,
        expires: session?.expires
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao verificar sessão:', error);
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