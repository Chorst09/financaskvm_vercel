import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import { executeD1, queryD1One } from '@/lib/d1-client';
import { getAdminNewUserNotificationTemplate, getWelcomeEmailTemplate, sendEmail } from '@/lib/email';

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

    const existingUser = await queryD1One(
      `SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`,
      [normalizedEmail]
    );

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });
    }

    let selectedPlan: { id: string; displayName: string; durationDays: number; price: number } | null = null;
    if (isPaidPlanSignup) {
      const plan = await queryD1One(
        `SELECT id, displayName, durationDays, price, isActive
         FROM license_plans
         WHERE id = ?
         LIMIT 1`,
        [planId]
      );

      if (!plan || !Boolean(plan.isActive)) {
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
    const now = new Date().toISOString();

    const createdUser = await executeD1(
      `INSERT INTO users (
         id, name, email, password, status, licenseStatus, trialEndsAt, role, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        validatedData.name,
        normalizedEmail,
        hashedPassword,
        'pending',
        isPaidPlanSignup ? 'inactive' : 'trial',
        null,
        'user',
        now,
        now,
      ]
    );

    if (!createdUser.success) {
      throw new Error(createdUser.error || 'Erro ao criar usuário');
    }

    if (selectedPlan) {
      const startDate = now;
      const expiryDate = new Date(Date.now() + selectedPlan.durationDays * 24 * 60 * 60 * 1000).toISOString();
      const licenseId = crypto.randomUUID();

      const licenseResult = await executeD1(
        `INSERT INTO licenses (
           id, userId, planId, licenseKey, status, startDate, expiryDate,
           autoRenew, paymentStatus, paymentAmount, notes, createdAt, updatedAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          licenseId,
          userId,
          selectedPlan.id,
          `PENDING-${userId.slice(0, 8)}-${selectedPlan.id.slice(0, 6)}`,
          'pending',
          startDate,
          expiryDate,
          0,
          'pending',
          selectedPlan.price,
          `Aguardando pagamento do plano ${selectedPlan.displayName}`,
          now,
          now,
        ]
      );

      if (!licenseResult.success) {
        throw new Error(licenseResult.error || 'Erro ao criar licença pendente');
      }
    }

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
