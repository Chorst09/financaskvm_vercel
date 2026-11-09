import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { prisma } from '@/lib/prisma';
import { getFamilyContext } from '@/lib/tenancy/context';
import { TenantAccessError } from '@/lib/tenancy/policy';

/**
 * GET /api/user/check-access
 *
 * Verifica se o usuário autenticado tem acesso ativo ao sistema.
 * Fonte de verdade única: PostgreSQL via Prisma.
 * Também expira automaticamente licenças/trials vencidos on-the-fly.
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    // MASTER must be able to manage a suspended family, including their own.
    // Revalidate the platform role in the database instead of trusting an old JWT.
    const platformUser = session.user.id ? await prisma.user.findUnique({
      where: { id: session.user.id }, select: { role: true, status: true },
    }) : null;
    if (platformUser?.role === 'admin' && platformUser.status === 'active') {
      return NextResponse.json({ access: true, licenseStatus: 'admin' });
    }
    const family = await getFamilyContext();
    if (family) {
      return NextResponse.json({ access: true,
        licenseStatus: family.family.planStatus.toLowerCase(),
        licenseExpiry: family.family.planExpiresAt, familyRole: family.role });
    }

    const userId    = (session.user as any).id as string | undefined;
    const userEmail = session.user.email?.trim().toLowerCase() ?? '';

    if (!userId && !userEmail) {
      return NextResponse.json(
        { error: 'Sessão inválida', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    // Única consulta ao banco — Prisma/PostgreSQL como fonte de verdade
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(userId    ? [{ id: userId }]          : []),
          ...(userEmail ? [{ email: userEmail }]    : []),
        ],
      },
      select: {
        id:            true,
        status:        true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt:   true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado', redirect: '/auth/signin' },
        { status: 401 }
      );
    }

    // ── Verificar status da conta ─────────────────────────────────────────────
    if (user.status === 'pending') {
      return NextResponse.json(
        { error: 'Conta pendente de aprovação', redirect: '/pending-approval' },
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
        { error: 'Conta reprovada', redirect: '/auth/signin?message=Conta%20reprovada.' },
        { status: 403 }
      );
    }

    const now = new Date();

    // ── Pagamento pendente ────────────────────────────────────────────────────
    if (user.licenseStatus === 'inactive') {
      return NextResponse.json(
        { error: 'Pagamento pendente', redirect: '/payment-pending' },
        { status: 403 }
      );
    }

    // ── Licença já expirada ────────────────────────────────────────────────────
    if (user.licenseStatus === 'expired') {
      return NextResponse.json(
        { error: 'Licença expirada', redirect: '/license-expired' },
        { status: 403 }
      );
    }

    // ── Trial: verificar e expirar on-the-fly se venceu ──────────────────────
    if (user.licenseStatus === 'trial') {
      const trialEnded = !user.trialEndsAt || user.trialEndsAt <= now;
      if (trialEnded) {
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired', updatedAt: now },
        });
        return NextResponse.json(
          { error: 'Trial expirado', redirect: '/license-expired' },
          { status: 403 }
        );
      }

      // Trial ainda ativo
      return NextResponse.json({
        access:        true,
        licenseStatus: 'trial',
        trialEndsAt:   user.trialEndsAt,
        daysRemaining: Math.ceil((user.trialEndsAt!.getTime() - now.getTime()) / 86_400_000),
      });
    }

    // ── Licença ativa: verificar expiração ────────────────────────────────────
    if (user.licenseStatus === 'active') {
      if (user.licenseExpiry && user.licenseExpiry <= now) {
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired', updatedAt: now },
        });
        return NextResponse.json(
          { error: 'Licença expirada', redirect: '/license-expired' },
          { status: 403 }
        );
      }

      return NextResponse.json({
        access:        true,
        licenseStatus: 'active',
        licenseExpiry: user.licenseExpiry,
      });
    }

    // Status desconhecido → negar por segurança
    return NextResponse.json(
      { error: 'Status de licença inválido', redirect: '/license-expired' },
      { status: 403 }
    );
    
  } catch (error) {
    if (error instanceof TenantAccessError) {
      return NextResponse.json({ access: false, error: error.message, redirect: '/license-expired' }, { status: error.status });
    }
    console.error('[CHECK-ACCESS] Erro:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar acesso', redirect: '/auth/signin' },
      { status: 500 }
    );
  }
}
