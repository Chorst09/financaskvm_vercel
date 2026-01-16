import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';
import { getUserFamilyId, checkFamilyAccess } from '@/lib/family-helper';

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
    const { email, role = 'member', familyId: requestedFamilyId } = body;

    // Validações
    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    if (!['owner', 'admin', 'member', 'viewer'].includes(role)) {
      return NextResponse.json(
        { error: 'Nível de permissão inválido' },
        { status: 400 }
      );
    }

    // Não pode convidar a si mesmo
    if (email.toLowerCase() === session.user.email?.toLowerCase()) {
      return NextResponse.json(
        { error: 'Você não pode convidar a si mesmo' },
        { status: 400 }
      );
    }

    // Obter familyId (usar a solicitada ou a padrão do usuário)
    const familyId = requestedFamilyId || await getUserFamilyId(session.user.id);
    
    if (!familyId) {
      return NextResponse.json(
        { error: 'Você não pertence a nenhuma família' },
        { status: 400 }
      );
    }

    // Verificar se tem permissão para convidar
    const access = await checkFamilyAccess(session.user.id, familyId);
    
    if (!access.canInvite) {
      return NextResponse.json(
        { error: 'Você não tem permissão para convidar membros' },
        { status: 403 }
      );
    }

    // Verificar se o usuário já é membro da família
    const existingMember = await prisma.familyMember.findFirst({
      where: {
        familyId,
        user: {
          email: email.toLowerCase()
        }
      }
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'Este usuário já é membro da família' },
        { status: 400 }
      );
    }

    // Verificar se já existe convite pendente
    const existingInvite = await prisma.familyInvitation.findFirst({
      where: {
        familyId,
        email: email.toLowerCase(),
        status: 'pending'
      }
    });

    if (existingInvite) {
      return NextResponse.json(
        { error: 'Já existe um convite pendente para este email' },
        { status: 400 }
      );
    }

    // Gerar token único
    const token = randomBytes(32).toString('hex');

    // Criar convite (expira em 48h)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    const invitation = await prisma.familyInvitation.create({
      data: {
        familyId,
        invitedBy: session.user.id,
        email: email.toLowerCase(),
        token,
        role,
        status: 'pending',
        expiresAt
      },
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

    // Enviar email com link de convite
    let emailSent = false;
    let emailError = null;
    
    try {
      const { sendEmail } = await import('@/lib/email');
      const inviteLink = `${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL}/families/accept-invite/${token}`;
      
      await sendEmail({
        to: email,
        subject: `Convite para ${invitation.family.name} no Finanças Zen`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Você foi convidado para ${invitation.family.name}!</h2>
            <p>${invitation.inviter.name || 'Um usuário'} (${invitation.inviter.email}) convidou você para fazer parte da família <strong>${invitation.family.name}</strong> no Finanças Zen.</p>
            <p>Como <strong>${role === 'owner' ? 'Proprietário' : role === 'admin' ? 'Administrador' : role === 'member' ? 'Membro' : 'Visualizador'}</strong>, você poderá ${
              role === 'owner' || role === 'admin' ? 'gerenciar e editar' : 
              role === 'member' ? 'editar' : 'visualizar'
            } os dados financeiros da família.</p>
            <div style="margin: 30px 0;">
              <a href="${inviteLink}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Aceitar Convite
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">Este convite expira em 48 horas.</p>
            <p style="color: #666; font-size: 14px;">Se você não esperava este convite, pode ignorar este email.</p>
          </div>
        `
      });
      
      emailSent = true;
    } catch (error: any) {
      emailError = error.message || 'Erro desconhecido';
      console.error('❌ Erro ao enviar email de convite:', error);
    }

    return NextResponse.json({
      success: true,
      invitationId: invitation.id,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
      emailSent,
      emailError,
      inviteLink: `${process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL}/families/accept-invite/${token}`
    });

  } catch (error) {
    console.error('Erro ao criar convite:', error);
    return NextResponse.json(
      { error: 'Erro ao criar convite' },
      { status: 500 }
    );
  }
}
