import { NextRequest, NextResponse } from 'next/server';
import { provisionFamily } from '@/lib/tenancy/provision';
import { Prisma } from '@prisma/client';
import { z } from 'zod';

import { getAdminNewUserNotificationTemplate, getWelcomeEmailTemplate, sendEmail } from '@/lib/email';
import { prisma } from '@/lib/prisma';

const TRIAL_DAYS = 7;

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres').refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Senha excede 72 bytes'),
  familyName: z.string().trim().min(2).max(100).optional(),
  isTrial: z.boolean().optional(),
  planId: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);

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

    const provisioned = await provisionFamily({
      familyName: validatedData.familyName || `Família de ${validatedData.name}`,
      name: validatedData.name, email: normalizedEmail,
      password: validatedData.password, planId,
    });
    const userId = provisioned.user.id;
    const trialEndsAt = provisioned.trialEndsAt;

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
        family: provisioned.family,
        familyRole: provisioned.user.familyRole,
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
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 409 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar usuário:', error);
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 });
  }
}
