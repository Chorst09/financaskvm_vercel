import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email && !session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Admin sempre tem acesso
    if (userRole === 'admin') {
      return NextResponse.json({ access: true });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { id: userId },
          { email: session.user.email?.trim().toLowerCase() || '' },
        ],
      },
      select: {
        id: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    // Verificar status do usuário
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

    const now = new Date();

    if (user.licenseStatus === 'inactive') {
      return NextResponse.json(
        { error: 'Pagamento pendente', redirect: '/payment-pending' },
        { status: 403 }
      );
    }

    if (user.licenseStatus === 'expired') {
      return NextResponse.json(
        { error: 'Licença expirada', redirect: '/license-expired' },
        { status: 403 }
      );
    }

    if (user.licenseStatus === 'trial') {
      if (!user.trialEndsAt || user.trialEndsAt <= now) {
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired', updatedAt: now },
        });

        return NextResponse.json(
          { error: 'Trial expirado', redirect: '/license-expired' },
          { status: 403 }
        );
      }
    }

    if (user.licenseStatus === 'active' && user.licenseExpiry && user.licenseExpiry <= now) {
      await prisma.user.update({
        where: { id: user.id },
        data: { licenseStatus: 'expired', updatedAt: now },
      });

      return NextResponse.json(
        { error: 'Licença expirada', redirect: '/license-expired' },
        { status: 403 }
      );
    }

    // Usuários ativos têm acesso
    return NextResponse.json({
      access: true,
      licenseStatus: user.licenseStatus,
      trialEndsAt: user.trialEndsAt,
      licenseExpiry: user.licenseExpiry,
    });
    
  } catch (error) {
    console.error('Erro ao verificar acesso:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar acesso', redirect: '/auth/signin' },
      { status: 500 }
    );
  }
}
