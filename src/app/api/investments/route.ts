import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const investmentSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  type: z.string().min(1, 'Tipo é obrigatório'),
  initialAmount: z.number().positive('Valor inicial deve ser positivo'),
  currentAmount: z.number().positive('Valor atual deve ser positivo'),
  purchaseDate: z.string().transform((str) => new Date(str)),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const investments = await prisma.investment.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(investments);
  } catch (error) {
    console.error('Erro ao buscar investimentos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = investmentSchema.parse(body);

<<<<<<< Updated upstream
=======
    // Buscar o familyId do usuário através de FamilyMember
    let familyMember = await prisma.familyMember.findFirst({
      where: { userId: session.user.id },
      select: { familyId: true },
    });

    // Se não tem família, criar uma automaticamente
    if (!familyMember?.familyId) {
      console.log('⚠️ Usuário sem família, criando família padrão...');
      try {
        const { createDefaultFamily } = await import('@/lib/family-helper');
        
        // Buscar dados do usuário para criar família
        const user = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { name: true }
        });
        
        const family = await createDefaultFamily(session.user.id, user?.name || undefined);
        
        familyMember = { familyId: family.id };
        console.log(`✅ Família criada automaticamente: ${family.name} (${family.id})`);
      } catch (error) {
        console.error('❌ Erro ao criar família padrão:', error);
        return NextResponse.json(
          { error: 'Erro ao configurar família do usuário. Tente fazer logout e login novamente.' },
          { status: 500 }
        );
      }
    }

>>>>>>> Stashed changes
    const investment = await prisma.investment.create({
      data: {
        ...validatedData,
        userId: session.user.id,
      },
    });

    return NextResponse.json(investment, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar investimento:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}