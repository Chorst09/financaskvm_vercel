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

    return NextResponse.json({ access: true });
  } catch (error) {
    console.error('Erro ao verificar acesso:', error);
    // Em caso de erro, permite acesso (fail-safe)
    return NextResponse.json({ access: true });
  }
}
