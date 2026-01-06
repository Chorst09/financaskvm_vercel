import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const bankAccountSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  accountNumber: z.string().min(1, 'Número da conta é obrigatório'),
  agency: z.string().optional(),
  accountType: z.enum(['corrente', 'poupança', 'investimento']),
  balance: z.number().default(0),
  accountLimit: z.number().optional(),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const accounts = await prisma.bankAccount.findMany({
      where: { userId: session.user.id },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    return NextResponse.json(accounts);
  } catch (error) {
    console.error('Erro ao buscar contas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar contas' },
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

    console.log('🔍 Session user ID:', session.user.id);
    
    // Verificar se o usuário existe
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true }
    });
    
    console.log('👤 Usuário encontrado:', userExists);
    
    if (!userExists) {
      console.error('❌ Usuário não existe no banco:', session.user.id);
      return NextResponse.json(
        { error: 'Usuário não encontrado. Por favor, faça logout e login novamente.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    console.log('📝 Dados recebidos no POST:', body);
    
    const validatedData = bankAccountSchema.parse(body);
    console.log('✅ Dados validados:', validatedData);

    // Verificar se já existe conta com este número
    const existingAccount = await prisma.bankAccount.findFirst({
      where: {
        userId: session.user.id,
        accountNumber: validatedData.accountNumber,
      },
    });

    if (existingAccount) {
      return NextResponse.json(
        { error: 'Já existe uma conta com este número' },
        { status: 400 }
      );
    }

    const account = await prisma.bankAccount.create({
      data: {
        userId: session.user.id,
        ...validatedData,
      },
    });

    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao criar conta:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
