import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const forecastSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  amount: z.number().optional(),
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().optional(),
  date: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional().nullable(),
  creditCardId: z.string().optional().nullable(),
  bankAccountId: z.string().optional().nullable(),
  explicitBankName: z.string().optional().nullable(),
  isFixed: z.boolean().optional(),
  installmentId: z.string().optional().nullable(),
  currentInstallment: z.number().optional().nullable(),
  totalInstallments: z.number().optional().nullable(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const item = await prisma.forecastItem.findFirst({
      where: { 
        id: id,
        userId: user.id 
      }
    });

    if (!item) {
      return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error) {
    console.error('Erro ao buscar forecast item:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const data = forecastSchema.parse(body);

    // Verificar se o item pertence ao usuário
    const existing = await prisma.forecastItem.findFirst({
      where: { 
        id: id,
        userId: user.id 
      }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 });
    }

    const updatePayload: any = {};
    if (data.description !== undefined) updatePayload.description = data.description;
    if (data.amount !== undefined) updatePayload.amount = data.amount;
    if (data.type !== undefined) updatePayload.type = data.type;
    if (data.category !== undefined) updatePayload.category = data.category;
    if (data.date !== undefined) updatePayload.date = new Date(data.date);
    if (data.dueDate !== undefined) updatePayload.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    if (data.creditCardId !== undefined) updatePayload.creditCardId = data.creditCardId;
    if (data.bankAccountId !== undefined) updatePayload.bankAccountId = data.bankAccountId;
    if (data.explicitBankName !== undefined) updatePayload.explicitBankName = data.explicitBankName;
    if (data.isFixed !== undefined) updatePayload.isFixed = data.isFixed;
    if (data.installmentId !== undefined) updatePayload.installmentId = data.installmentId;
    if (data.currentInstallment !== undefined) updatePayload.currentInstallment = data.currentInstallment;
    if (data.totalInstallments !== undefined) updatePayload.totalInstallments = data.totalInstallments;

    const updated = await prisma.forecastItem.update({
      where: { id: id },
      data: updatePayload,
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar forecast item:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    // Verificar se o item pertence ao usuário
    const existing = await prisma.forecastItem.findFirst({
      where: { 
        id: id,
        userId: user.id 
      }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 });
    }

    if (request.nextUrl.searchParams.get('deleteAllRelated') === 'true' && existing.installmentId) {
      await prisma.forecastItem.deleteMany({
        where: {
          userId: user.id,
          installmentId: existing.installmentId,
          currentInstallment: { gte: existing.currentInstallment ?? 0 },
        },
      });
    } else {
      await prisma.forecastItem.delete({ where: { id } });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir forecast item:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
