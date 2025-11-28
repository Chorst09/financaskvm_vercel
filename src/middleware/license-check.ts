import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';

export async function checkLicense(request: NextRequest) {
  try {
    const token = await getToken({ req: request });
    
    if (!token?.sub) {
      return NextResponse.redirect(new URL('/auth/signin', request.url));
    }

    const user = await prisma.user.findUnique({
      where: { id: token.sub },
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
      return NextResponse.redirect(new URL('/auth/signin', request.url));
    }

    // Admin sempre tem acesso
    if (user.role === 'admin') {
      return NextResponse.next();
    }

    // Verificar se usuário está aprovado
    if (user.status === 'pending') {
      return NextResponse.redirect(new URL('/pending-approval', request.url));
    }

    if (user.status === 'suspended') {
      return NextResponse.redirect(new URL('/account-suspended', request.url));
    }

    // Verificar licença
    const now = new Date();
    
    // Se está em trial
    if (user.licenseStatus === 'trial') {
      if (user.trialEndsAt && now > user.trialEndsAt) {
        // Trial expirado
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired' },
        });
        return NextResponse.redirect(new URL('/license-expired', request.url));
      }
      return NextResponse.next();
    }

    // Se tem licença ativa
    if (user.licenseStatus === 'active') {
      if (user.licenseExpiry && now > user.licenseExpiry) {
        // Licença expirada
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'expired' },
        });
        return NextResponse.redirect(new URL('/license-expired', request.url));
      }
      return NextResponse.next();
    }

    // Licença expirada ou suspensa
    if (user.licenseStatus === 'expired') {
      return NextResponse.redirect(new URL('/license-expired', request.url));
    }

    if (user.licenseStatus === 'suspended') {
      return NextResponse.redirect(new URL('/account-suspended', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error('Erro na verificação de licença:', error);
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
}
