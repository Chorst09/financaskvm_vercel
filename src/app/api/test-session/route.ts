import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({
      hasSession: !!session,
      user: session?.user ? {
        id: (session.user as any).id,
        email: session.user.email,
        name: session.user.name,
        role: (session.user as any).role,
      } : null,
    });
  } catch (error) {
    console.error('Erro ao verificar sessão:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}