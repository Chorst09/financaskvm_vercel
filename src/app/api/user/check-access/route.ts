import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email && !session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    // Para usuários de fallback, sempre permitir acesso
    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;
    const userStatus = (session.user as any).status;

    // Admin sempre tem acesso
    if (userRole === 'admin') {
      return NextResponse.json({ access: true });
    }

    // Verificar status do usuário
    if (userStatus === 'pending') {
      return NextResponse.json(
        { error: 'Conta pendente', redirect: '/pending-approval' },
        { status: 403 }
      );
    }

    if (userStatus === 'suspended') {
      return NextResponse.json(
        { error: 'Conta suspensa', redirect: '/account-suspended' },
        { status: 403 }
      );
    }

    if (userStatus === 'rejected') {
      return NextResponse.json(
        { error: 'Conta reprovada', redirect: '/auth/signin?message=Conta%20reprovada.%20Entre%20em%20contato%20com%20o%20administrador.' },
        { status: 403 }
      );
    }

    // Usuários ativos têm acesso
    return NextResponse.json({ access: true });
    
  } catch (error) {
    console.error('Erro ao verificar acesso:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar acesso', redirect: '/auth/signin' },
      { status: 500 }
    );
  }
}
