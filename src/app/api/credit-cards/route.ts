import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const creditCardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  cardNumber: z.string().min(1, 'Bandeira é obrigatória'),
  limit: z.number().nonnegative('Limite deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31),
  closingDay: z.number().min(1).max(31),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const cards = await prisma.creditCard.findMany({
      where: { userId: session.user.id },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    // Transformar dados para corresponder ao formato esperado pela página
    const transformedCards = cards.map(card => {
      console.log(`🔍 Cartão original do banco:`, {
        id: card.id,
        name: card.name,
        limit: card.limit,
        tipo_limit: typeof card.limit
      });
      
      return {
        ...card,
        bankName: card.name,
        cardFlag: card.cardNumber,
        creditLimit: card.limit ?? 0, // Garantir que não seja null/undefined
        dueDateDay: card.dueDay,
      };
    });

    console.log('📤 Retornando cartões transformados:', JSON.stringify(transformedCards, null, 2));

    return NextResponse.json(transformedCards);
  } catch (error) {
    console.error('Erro ao buscar cartões:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar cartões' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 POST /api/credit-cards - Iniciando...');
    console.log('🌍 Ambiente:', process.env.NODE_ENV);
    console.log('🔗 Database URL definida:', !!process.env.DATABASE_URL);
    
    const session = await getServerSession(authOptions);
    console.log('👤 Sessão encontrada:', !!session, 'User ID:', session?.user?.id);

    if (!session?.user?.id) {
      console.log('❌ Sessão inválida');
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    console.log('📥 Dados recebidos:', JSON.stringify(body, null, 2));
    
    const validatedData = creditCardSchema.parse(body);
    console.log('✅ Dados validados:', JSON.stringify(validatedData, null, 2));

    // Não verificar duplicatas por bandeira - usuário pode ter múltiplos cartões da mesma bandeira
    console.log('🔍 Prosseguindo sem verificação de duplicata por bandeira...');
    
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

    console.log('👨‍👩‍👧‍👦 Família do usuário:', familyMember.familyId);
    
>>>>>>> Stashed changes
    const cardData = {
      userId: session.user.id,
      name: validatedData.name,
      cardNumber: validatedData.cardNumber,
      limit: validatedData.limit || 0,
      dueDay: validatedData.dueDay,
      closingDay: validatedData.closingDay,
      logoKey: validatedData.logoKey || null,
      photoUrl: validatedData.photoUrl || null,
    };
    
    console.log('💾 Criando cartão com dados:', JSON.stringify(cardData, null, 2));

    const card = await prisma.creditCard.create({
      data: cardData,
    });

    console.log('✅ Cartão criado com sucesso:', card.id);
    return NextResponse.json(card, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Erro de validação:', error.errors);
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('❌ Erro ao criar cartão:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    
    return NextResponse.json(
      { error: 'Erro ao criar cartão', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
