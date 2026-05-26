import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import { getAdminNewUserNotificationTemplate, getWelcomeEmailTemplate, sendEmail } from '@/lib/email';
import { prisma } from '@/lib/prisma';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  isTrial: z.boolean().optional(),
  planId: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);
    const planId = validatedData.planId || null;
    const isTrial = validatedData.isTrial || false;
    const isPaidPlanSignup = !!planId && planId !== 'trial';

    const normalizedEmail = validatedData.email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });
    }

    let selectedPlan: { id: string; displayName: string; durationDays: number; price: number } | null = null;
    if (isPaidPlanSignup) {
      const plan = await prisma.licensePlan.findFirst({
        where: { id: planId, isActive: true },
        select: {
          id: true,
          displayName: true,
          durationDays: true,
          price: true,
        },
      });

      if (!plan) {
        return NextResponse.json({ error: 'Plano selecionado não encontrado' }, { status: 400 });
      }

      selectedPlan = {
        id: plan.id,
        displayName: plan.displayName,
        durationDays: Number(plan.durationDays || 0),
        price: Number(plan.price || 0),
      };
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);
    const userId = crypto.randomUUID();
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          name: validatedData.name,
          email: normalizedEmail,
          password: hashedPassword,
          status: 'pending',
          licenseStatus: isPaidPlanSignup ? 'inactive' : 'trial',
          trialEndsAt: null,
          role: 'user',
          createdAt: now,
          updatedAt: now,
        },
      });

      if (selectedPlan) {
        const expiryDate = new Date(now.getTime() + selectedPlan.durationDays * 24 * 60 * 60 * 1000);

        await tx.license.create({
          data: {
            id: crypto.randomUUID(),
            userId,
            planId: selectedPlan.id,
            licenseKey: `PENDING-${userId.slice(0, 8)}-${selectedPlan.id.slice(0, 6)}`,
            status: 'pending',
            startDate: now,
            expiryDate,
            autoRenew: false,
            paymentStatus: 'pending',
            paymentAmount: selectedPlan.price,
            notes: `Aguardando pagamento do plano ${selectedPlan.displayName}`,
            createdAt: now,
            updatedAt: now,
          },
        });
      }
    });

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: '🎉 Bem-vindo ao Finanças Zen!',
        html: getWelcomeEmailTemplate(validatedData.name || 'Usuário', {
          signupMode: isPaidPlanSignup ? 'paid' : 'trial',
          planName: selectedPlan?.displayName || null,
        }),
      });
    } catch (emailError) {
      console.error('Erro ao enviar email de boas-vindas:', emailError);
    }

    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'chorstconsult@gmail.com';
      await sendEmail({
        to: adminEmail,
        subject: '🔔 Novo Usuário Cadastrado - Aprovação Necessária',
        html: getAdminNewUserNotificationTemplate(validatedData.name || 'Usuário', normalizedEmail, userId, {
          signupMode: isPaidPlanSignup ? 'paid' : 'trial',
          planName: selectedPlan?.displayName || null,
        }),
      });
    } catch (emailError) {
      console.error('Erro ao enviar email ao administrador:', emailError);
    }

    return NextResponse.json(
      {
        user: {
          id: userId,
          email: normalizedEmail,
          name: validatedData.name,
          imageUrl: null,
        },
        requiresApproval: !isPaidPlanSignup,
        requiresPayment: isPaidPlanSignup,
        message: isPaidPlanSignup
          ? 'Conta criada com sucesso! Finalize o pagamento para liberar seu acesso automaticamente.'
          : isTrial
            ? 'Conta criada com sucesso! Sua conta está aguardando aprovação do administrador para iniciar o trial.'
            : 'Conta criada com sucesso! Sua conta está aguardando aprovação do administrador.',
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 });
  }
}
