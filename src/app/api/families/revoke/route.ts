import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getUserFamilyId } from '@/lib/family-helper';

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
    const { invitationId, memberId } = body;

    // Revogar convite pendente
    if (invitationId) {
      const invitation = await prisma.familyInvitation.findUnique({
        where: { id: invitationId },
        include: { family: true }
      });

      if (!invitation) {
        return NextResponse.json(
          { error: 'Convite não encontrado' },
          { status: 404 }
        );
      }

      // Verificar se é o dono da família
      const familyId = await getUserFamilyId(session.user.id);
      if (invitation.familyId !== familyId) {
        return NextResponse.json(
          { error: 'Você não tem permissão para revogar este convite' },
          { status: 403 }
        );
      }

      await prisma.familyInvitation.update({
        where: { id: invitationId },
        data: {
          status: 'revoked',
          revokedAt: new Date()
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Convite revogado com sucesso'
      });
    }

    // Remover membro da família
    if (memberId) {
      const member = await prisma.familyMember.findUnique({
        where: { id: memberId },
        include: { family: true }
      });

      if (!member) {
        return NextResponse.json(
          { error: 'Membro não encontrado' },
          { status: 404 }
        );
      }

      // Verificar se é o dono da família
      const familyId = await getUserFamilyId(session.user.id);
      if (member.familyId !== familyId) {
        return NextResponse.json(
          { error: 'Você não tem permissão para remover este membro' },
          { status: 403 }
        );
      }

      // Não pode remover o único owner
      if (member.role === 'owner') {
        const ownersCount = await prisma.familyMember.count({
          where: {
            familyId: member.familyId,
            role: 'owner'
          }
        });

        if (ownersCount <= 1) {
          return NextResponse.json(
            { error: 'Não é possível remover o único proprietário da família' },
            { status: 400 }
          );
        }
      }

      await prisma.familyMember.delete({
        where: { id: memberId }
      });

      return NextResponse.json({
        success: true,
        message: 'Membro removido com sucesso'
      });
    }

    return NextResponse.json(
      { error: 'invitationId ou memberId é obrigatório' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Erro ao revogar:', error);
    return NextResponse.json(
      { error: 'Erro ao revogar' },
      { status: 500 }
    );
  }
}
