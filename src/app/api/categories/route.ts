import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  type: z.enum(['income', 'expense']),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3b82f6'),
  icon: z.string().min(1, 'Ícone é obrigatório').default('HelpCircle'),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const where: any = { userId: session.user.id };

    if (type && ['income', 'expense'].includes(type)) {
      where.type = type;
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar categorias' },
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
    
    // Verificar se o usuário existe e criar se necessário
    let userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true }
    });
    
    // Se o usuário não existe, criar automaticamente (pode acontecer após reset do banco)
    if (!userExists && session.user.email) {
      try {
        userExists = await prisma.user.create({
          data: {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name || 'Usuário',
            status: 'active',
            licenseStatus: 'trial'
          },
          select: { id: true, email: true }
        });
      } catch (createError) {
        console.error('Error creating user:', createError);
        return NextResponse.json(
          { error: 'Erro ao criar usuário' },
          { status: 500 }
        );
      }
    }

    const body = await request.json();
    const validatedData = categorySchema.parse(body);

<<<<<<< Updated upstream
    // Verificar se já existe categoria com este nome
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

    // Verificar se já existe categoria com este nome na família
>>>>>>> Stashed changes
    const existingCategory = await prisma.category.findFirst({
      where: {
        userId: session.user.id,
        name: validatedData.name,
      },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'Já existe uma categoria com este nome' },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        userId: session.user.id,
        ...validatedData,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar categoria:', error);
    return NextResponse.json(
      { error: 'Erro ao criar categoria' },
      { status: 500 }
    );
  }
}
