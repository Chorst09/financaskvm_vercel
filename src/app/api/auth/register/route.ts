import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validatedData = registerSchema.parse(body);

    // Verificar se usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Usuário com este email já existe' },
        { status: 400 }
      );
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Criar usuário
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        name: validatedData.name,
        password: hashedPassword,
        imageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${validatedData.email}`,
      },
    });

    // Criar categorias padrão
    const defaultCategories = [
      { name: 'Alimentação', type: 'expense', color: '#ef4444' },
      { name: 'Transporte', type: 'expense', color: '#f97316' },
      { name: 'Saúde', type: 'expense', color: '#ec4899' },
      { name: 'Educação', type: 'expense', color: '#8b5cf6' },
      { name: 'Lazer', type: 'expense', color: '#06b6d4' },
      { name: 'Salário', type: 'income', color: '#22c55e' },
      { name: 'Freelance', type: 'income', color: '#10b981' },
    ];

    await Promise.all(
      defaultCategories.map((cat) =>
        prisma.category.create({
          data: {
            userId: user.id,
            ...cat,
          },
        })
      )
    );

    return NextResponse.json(
      {
        message: 'Usuário registrado com sucesso',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao registrar usuário:', error);
    return NextResponse.json(
      { error: 'Erro ao registrar usuário' },
      { status: 500 }
    );
  }
}
