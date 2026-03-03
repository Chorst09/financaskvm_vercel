import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { findUserByEmail, findUserById } from '@/lib/d1-auth-adapter';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email && !session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    const user =
      (session.user.id ? await findUserById(session.user.id) : null) ||
      (session.user.email ? await findUserByEmail(session.user.email) : null);

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado', redirect: '/auth/signin' },
        { status: 404 }
      );
    }

    // Admin sempre tem acesso
    if (user.role === 'admin') {
      return NextResponse.json({ access: true });
    }

    // Verificar se usuário está aprovado
    if (user.status === 'pending') {
      return NextResponse.json(
        { error: 'Conta pendente', redirect: '/pending-approval' },
        { status: 403 }
      );
    }

    if (user.status === 'suspended') {
      return NextResponse.json(
        { error: 'Conta suspensa', redirect: '/account-suspended' },
        { status: 403 }
      );
    }

    if (user.status === 'rejected') {
      return NextResponse.json(
        { error: 'Conta reprovada', redirect: '/auth/signin?message=Conta%20reprovada.%20Entre%20em%20contato%20com%20o%20administrador.' },
        { status: 403 }
      );
    }

    // No fluxo D1, liberar acesso para usuários ativos.
    return NextResponse.json({ access: true });
  } catch (error) {
    console.error('Erro ao verificar acesso:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar acesso', redirect: '/auth/signin' },
      { status: 500 }
    );
  }
}
