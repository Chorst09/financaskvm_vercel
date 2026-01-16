import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { error: 'Token é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar convite
    const invitation = await prisma.familyInvitation.findUnique({
      where: { token },
      include: {
        family: true,
        inviter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!invitation) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se já foi aceito
    if (invitation.status === 'accepted') {
      return NextResponse.json(
        { error: 'Este convite já foi aceito' },
        { status: 400 }
      );
    }

    // Verificar se foi revogado
    if (invitation.status === 'revoked') {
      return NextResponse.json(
        { error: 'Este convite foi revogado' },
        { status: 400 }
      );
    }

    // Verificar se expirou
    if (new Date() > invitation.expiresAt) {
      await prisma.familyInvitation.update({
        where: { id: invitation.id },
        data: { status: 'expired' }
      });

      return NextResponse.json(
        { error: 'Este convite expirou' },
        { status: 400 }
      );
    }

    // Verificar se o email do usuário logado corresponde ao convite
    if (session.user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Este convite foi enviado para outro email' },
        { status: 403 }
      );
    }

    // Verificar se já é membro
    const existingMember = await prisma.familyMember.findUnique({
      where: {
        familyId_userId: {
          familyId: invitation.familyId,
          userId: session.user.id
        }
      }
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'Você já é membro desta família' },
        { status: 400 }
      );
    }

    // Aceitar convite - criar membership e atualizar convite
    const [membership, updatedInvitation] = await prisma.$transaction([
      prisma.familyMember.create({
        data: {
          familyId: invitation.familyId,
          userId: session.user.id,
          role: invitation.role
        },
        include: {
          family: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      }),
      prisma.familyInvitation.update({
        where: { id: invitation.id },
        data: {
          status: 'accepted',
          acceptedAt: new Date()
        }
      })
    ]);

    // Enviar email de notificação para quem convidou
    try {
      const { sendEmail } = await import('@/lib/email');
      if (invitation.inviter.email) {
        await sendEmail({
          to: invitation.inviter.email,
          subject: `${session.user.name || 'Um usuário'} aceitou seu convite no Finanças Zen`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Convite Aceito!</h2>
              <p><strong>${session.user.name || session.user.email}</strong> aceitou seu convite e agora faz parte de <strong>${invitation.family.name}</strong>.</p>
              <p>Papel: <strong>${invitation.role === 'owner' ? 'Proprietário' : invitation.role === 'admin' ? 'Administrador' : invitation.role === 'member' ? 'Membro' : 'Visualizador'}</strong></p>
              <div style="margin: 30px 0;">
                <a href="${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL}/settings" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Ver Membros da Família
                </a>
              </div>
            </div>
          `
        });
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de aceitação:', emailError);
    }

    return NextResponse.json({
      success: true,
      membership: {
        id: membership.id,
        familyId: membership.familyId,
        role: membership.role,
        family: membership.family,
        joinedAt: membership.joinedAt
      }
    });

  } catch (error) {
    console.error('Erro ao aceitar convite:', error);
    return NextResponse.json(
      { error: 'Erro ao aceitar convite' },
      { status: 500 }
    );
  }
}
