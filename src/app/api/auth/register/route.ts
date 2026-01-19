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
  isInvite: z.boolean().optional(), // NOVO: Marca se é convite
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);
    const planId = body.planId;
    const isTrial = validatedData.isTrial || false;
    const isInvite = validatedData.isInvite || false; // NOVO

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

    // Hash da senha
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Configurar trial de 30 dias
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 30);

    // Se é convite, criar usuário ATIVO (não precisa aprovação)
    const userStatus = isInvite ? 'active' : 'pending';

    // Criar usuário
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        status: userStatus, // ATIVO se for convite, PENDING se for cadastro normal
        licenseStatus: isInvite ? 'active' : 'trial', // ATIVO se for convite (herda da família)
        trialEndsAt: isInvite ? null : trialEndsAt, // Sem trial se for convite
      },
    });

    // NOVO: Criar família automaticamente para TODOS os novos usuários (exceto convites)
    if (!isInvite) {
      try {
        const { createDefaultFamily } = await import('@/lib/family-helper');
        const family = await createDefaultFamily(user.id, user.name || undefined);
        console.log(`✅ Família criada automaticamente no registro: ${family.name} (${family.id})`);
      } catch (familyError) {
        console.error('❌ Erro ao criar família no registro:', familyError);
        // Não falhar o registro se a família não for criada - será criada no primeiro login
      }
    }

    // Se um plano pago foi selecionado (não trial e não convite), criar uma licença pendente
    if (planId && planId !== 'trial' && !isInvite) {
      const plan = await prisma.licensePlan.findUnique({
        where: { id: planId },
      });

      if (plan) {
        // Gerar chave temporária da licença
        const tempLicenseKey = `TEMP_${user.id.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;
        
        // Calcular data de expiração
        const startDate = new Date();
        const expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
        
        // Criar licença pendente (será ativada após aprovação e pagamento)
        await prisma.license.create({
          data: {
            userId: user.id,
            planId: plan.id,
            licenseKey: tempLicenseKey,
            status: 'pending',
            startDate: startDate,
            expiryDate: expiryDate,
            paymentStatus: 'pending',
            paymentAmount: plan.price,
            notes: `Aguardando aprovação do administrador e pagamento - Plano: ${plan.displayName}`,
          },
        });
      }
    }

    // Enviar email de boas-vindas ao usuário (apenas se não for convite)
    if (!isInvite) {
      try {
        await sendEmail({
          to: user.email,
          subject: '🎉 Bem-vindo ao Finanças Zen!',
          html: getWelcomeEmailTemplate(user.name || 'Usuário'),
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
            user.id
          ),
        });
      } catch (emailError) {
        console.error('Erro ao enviar email ao administrador:', emailError);
        // Não falhar o registro se o email não for enviado
      }
    }

    // Retornar dados do usuário (sem a senha)
    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        },
        message: isInvite
          ? 'Conta criada com sucesso! Você já pode fazer login e aceitar o convite.'
          : isTrial 
            ? 'Conta criada com sucesso! Aguarde a aprovação do administrador para iniciar seu teste gratuito de 30 dias.'
            : 'Conta criada com sucesso! Aguarde a aprovação do administrador.',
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
