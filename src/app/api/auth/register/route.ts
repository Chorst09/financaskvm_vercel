import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { sendEmail, getAdminNewUserNotificationTemplate, getWelcomeEmailTemplate } from '@/lib/email';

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

    let selectedPlan: { id: string; displayName: string; durationDays: number; price: number } | null = null;
    if (isPaidPlanSignup) {
      selectedPlan = await prisma.licensePlan.findUnique({
        where: { id: planId! },
        select: { id: true, displayName: true, durationDays: true, price: true },
      });

      if (!selectedPlan) {
        return NextResponse.json(
          { error: 'Plano selecionado não encontrado' },
          { status: 400 }
        );
      }
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Novo cadastro inicia pendente; acesso é liberado por aprovação admin ou pagamento aprovado.
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        status: 'pending',
        licenseStatus: isPaidPlanSignup ? 'inactive' : 'trial',
        trialEndsAt: null,
      },
    });

    // Se um plano pago foi selecionado, criar licença pendente para ser ativada no webhook de pagamento.
    if (selectedPlan) {
      await prisma.license.create({
        data: {
          userId: user.id,
          planId: selectedPlan.id,
          licenseKey: `PENDING-${user.id.slice(0, 8)}-${selectedPlan.id.slice(0, 6)}`,
          status: 'pending',
          startDate: new Date(),
          expiryDate: new Date(Date.now() + selectedPlan.durationDays * 24 * 60 * 60 * 1000),
          paymentStatus: 'pending',
          paymentAmount: selectedPlan.price,
          notes: `Aguardando pagamento do plano ${selectedPlan.displayName}`,
        },
      });
    }

    // Enviar email de boas-vindas ao usuário
    try {
      await sendEmail({
        to: user.email,
        subject: '🎉 Bem-vindo ao Finanças Zen!',
        html: getWelcomeEmailTemplate(user.name || 'Usuário', {
          signupMode: isPaidPlanSignup ? 'paid' : 'trial',
          planName: selectedPlan?.displayName || null,
        }),
      });
    } catch (emailError) {
      console.error('Erro ao enviar email de boas-vindas:', emailError);
      // Não falhar o registro se o email não for enviado
    }

    // Enviar email de notificação ao administrador
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'chorstconsult@gmail.com';
      await sendEmail({
        to: adminEmail,
        subject: '🔔 Novo Usuário Cadastrado - Aprovação Necessária',
        html: getAdminNewUserNotificationTemplate(
          user.name || 'Usuário',
          user.email,
          user.id,
          {
            signupMode: isPaidPlanSignup ? 'paid' : 'trial',
            planName: selectedPlan?.displayName || null,
          }
        ),
      });
    } catch (emailError) {
      console.error('Erro ao enviar email ao administrador:', emailError);
      // Não falhar o registro se o email não for enviado
    }

    // Retornar dados do usuário (sem a senha)
    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          imageUrl: user.image,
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
