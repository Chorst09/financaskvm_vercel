import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { image, name } = await request.json();

    if (!image) {
      return NextResponse.json({ error: 'Imagem é obrigatória' }, { status: 400 });
    }

    // Validar se é uma imagem base64 válida
    if (!image.startsWith('data:image/')) {
      return NextResponse.json({ error: 'Formato de imagem inválido' }, { status: 400 });
    }

    // Atualizar o usuário no banco de dados
    const updatedUser = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: {
        image,
        ...(name && { name }),
      },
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
    console.error('Erro ao fazer upload da foto de perfil:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}