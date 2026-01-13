import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateMaterialSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  category: z.string().optional(),
  unit: z.string().optional(),
  unitPrice: z.number().positive('Preço unitário deve ser positivo').optional(),
  supplier: z.string().optional(),
  description: z.string().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateMaterialSchema.parse(body);

    // Verificar se o material existe e pertence ao usuário
    const existingMaterial = await prisma.material.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingMaterial) {
      return NextResponse.json(
        { error: 'Material não encontrado' },
        { status: 404 }
      );
    }

    const updatedMaterial = await prisma.material.update({
      where: { id: params.id },
      data: validatedData,
    });

    return NextResponse.json(updatedMaterial);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar material:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se o material existe e pertence ao usuário
    const existingMaterial = await prisma.material.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingMaterial) {
      return NextResponse.json(
        { error: 'Material não encontrado' },
        { status: 404 }
      );
    }

    await prisma.material.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar material:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}