import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Obter sessão do NextAuth
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Não autorizado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    const userEmail = session.user.email;

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: {
        id: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt: true,
        role: true,
      },
    });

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

    // Verificar licença
    const now = new Date();

    // Se está em trial
    if (user.licenseStatus === 'trial') {
      if (user.trialEndsAt && now > user.trialEndsAt) {
        // Trial expirado - atualizar status
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired' },
        });
        return NextResponse.json(
          { error: 'Trial expirado', redirect: '/license-expired' },
          { status: 403 }
        );
      }
      return NextResponse.json({ access: true });
    }

    // Se tem licença ativa
    if (user.licenseStatus === 'active') {
      if (user.licenseExpiry && now > user.licenseExpiry) {
        // Licença expirada - atualizar status
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired' },
        });
        return NextResponse.json(
          { error: 'Licença expirada', redirect: '/license-expired' },
          { status: 403 }
        );
      }
      return NextResponse.json({ access: true });
    }

    // Conta criada para pagamento, mas ainda sem licença ativa
    if (user.licenseStatus === 'inactive') {
      const pendingLicense = await prisma.license.findFirst({
        where: {
          userId: user.id,
          paymentStatus: 'pending',
        },
        orderBy: { createdAt: 'desc' },
        select: { id: true },
      });

      return NextResponse.json(
        {
          error: 'Licença inativa',
          redirect: pendingLicense ? '/payment-pending' : '/license-expired',
        },
        { status: 403 }
      );
    }

    // Licença expirada ou suspensa
    if (user.licenseStatus === 'expired') {
      return NextResponse.json(
        { error: 'Licença expirada', redirect: '/license-expired' },
        { status: 403 }
      );
    }

    if (user.licenseStatus === 'suspended') {
      return NextResponse.json(
        { error: 'Licença suspensa', redirect: '/account-suspended' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Status de licença inválido', redirect: '/license-expired' },
      { status: 403 }
    );
  } catch (error) {
    console.error('Erro ao verificar acesso:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar acesso', redirect: '/auth/signin' },
      { status: 500 }
    );
  }
}
