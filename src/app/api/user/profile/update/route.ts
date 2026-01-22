import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { name, image } = await request.json();

    // Validar se pelo menos um campo foi fornecido
    if (!name && !image) {
      return NextResponse.json({ error: 'Pelo menos um campo deve ser fornecido' }, { status: 400 });
    }

    // Preparar dados para atualização
    const updateData: any = {};
    
    if (name !== undefined) {
      updateData.name = name;
    }
    
    if (image !== undefined) {
      // Validar se é uma imagem base64 válida (se fornecida)
      if (image && !image.startsWith('data:image/')) {
        return NextResponse.json({ error: 'Formato de imagem inválido' }, { status: 400 });
      }
      updateData.image = image;
    }

    // Atualizar o usuário no banco de dados
    const updatedUser = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        ...updatedUser,
        imageUrl: updatedUser.image,
      },
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}