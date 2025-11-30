import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);
    const planId = body.planId;

    // Verificar se usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 400 }
      );
    }

    // Verificar se o plano existe
    if (planId) {
      const plan = await prisma.licensePlan.findUnique({
        where: { id: planId },
      });

      if (!plan) {
        return NextResponse.json(
          { error: 'Plano inválido' },
          { status: 400 }
        );
      }
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Criar usuário com status pending (aguardando aprovação)
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        status: 'pending', // Usuário precisa ser aprovado pelo admin
        licenseStatus: 'trial',
        trialEndsAt,
      },
    });

    // Se um plano foi selecionado, criar uma licença pendente
    if (planId) {
      const plan = await prisma.licensePlan.findUnique({
        where: { id: planId },
      });

      if (plan) {
        // Criar licença pendente (será ativada pelo admin)
        await prisma.license.create({
          data: {
            userId: user.id,
            planId: plan.id,
            licenseKey: `PENDING-${user.id.slice(0, 8)}`,
            status: 'pending',
            startDate: new Date(),
            expiryDate: new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000),
            paymentStatus: 'pending',
            paymentAmount: plan.price,
            notes: `Aguardando aprovação do administrador - Plano: ${plan.displayName}`,
          },
        });
      }
    }

    // Retornar dados do usuário (sem a senha)
    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          imageUrl: user.imageUrl,
        },
        message: 'Conta criada com sucesso! Aguarde a aprovação do administrador.',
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

    console.error('Erro ao criar usuário:', error);
    return NextResponse.json(
      { error: 'Erro ao criar usuário' },
      { status: 500 }
    );
  }
}
