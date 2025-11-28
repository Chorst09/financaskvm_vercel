import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const data = await request.json();
    const userId = params.id;

    // Não permitir alterar o próprio status
    if (userId === (session.user as any).id) {
      return NextResponse.json(
        { error: 'Não é possível alterar seu próprio status' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    
    if (data.status) {
      updateData.status = data.status;
      
      // Se aprovando usuário, definir trial
      if (data.status === 'active') {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (user && user.licenseStatus === 'trial' && !user.trialEndsAt) {
          const trialEndsAt = new Date();
          trialEndsAt.setDate(trialEndsAt.getDate() + 7); // 7 dias de trial
          updateData.trialEndsAt = trialEndsAt;
        }
      }
    }
    
    if (data.role) updateData.role = data.role;
    if (data.licenseStatus) updateData.licenseStatus = data.licenseStatus;
    if (data.licenseExpiry) updateData.licenseExpiry = new Date(data.licenseExpiry);

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const userId = params.id;

    // Não permitir deletar o próprio usuário
    if (userId === (session.user as any).id) {
      return NextResponse.json(
        { error: 'Não é possível deletar sua própria conta' },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
