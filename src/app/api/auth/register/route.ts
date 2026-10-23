import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import { getAdminNewUserNotificationTemplate, getWelcomeEmailTemplate, sendEmail } from '@/lib/email';
import { prisma } from '@/lib/prisma';

const TRIAL_DAYS = 7;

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

    // TODOS os usuários começam com trial de 7 dias
    const isTrial = true; // Sempre trial primeiro
    const planId = validatedData.planId;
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

    // Trial: conta ativa imediatamente com expiração em 7 dias
    // Pago: conta ativa COM trial, mas lembrete para pagar após os 7 dias
    const trialEndsAt = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

    const userStatus = 'active'; // Sempre ativo com trial
    const licenseStatus = 'trial'; // Sempre começa com trial

    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          name: validatedData.name,
          email: normalizedEmail,
          password: hashedPassword,
          status: userStatus,
          licenseStatus,
          trialEndsAt,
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
        subject: isPaidPlanSignup
          ? `🔔 Novo Cadastro com Plano — ${validatedData.name}`
          : `🔔 Novo Trial Iniciado — ${validatedData.name}`,
        html: getAdminNewUserNotificationTemplate(validatedData.name || 'Usuário', normalizedEmail, userId, {
          signupMode: isPaidPlanSignup ? 'paid-with-trial' : 'trial',
          planName: selectedPlan?.displayName || null,
          trialDays: TRIAL_DAYS,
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
        requiresApproval: false,
        requiresPayment: isPaidPlanSignup,
        trialEndsAt: trialEndsAt?.toISOString() || null,
        selectedPlanId: isPaidPlanSignup ? planId : null,
        message: isPaidPlanSignup
          ? `Conta criada! Você tem ${TRIAL_DAYS} dias grátis para testar. Após o período, complete o pagamento para continuar usando.`
          : `Conta criada! Você tem ${TRIAL_DAYS} dias de acesso gratuito. Aproveite!`,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar usuário:', error);
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 });
  }
}
