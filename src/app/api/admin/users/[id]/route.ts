import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getApprovalEmailTemplate, sendEmail } from '@/lib/email';

const updateUserSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  email: z.string().email('Email inválido').optional(),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
  role: z.enum(['user', 'admin', 'director']).optional(),
  status: z.enum(['active', 'pending', 'suspended', 'rejected']).optional(),
  licenseStatus: z.enum(['trial', 'active', 'expired', 'suspended', 'inactive']).optional(),
});

// Função auxiliar para verificar autenticação
async function checkAuth() {
  try {
    const session = await getServerSession(authOptions);
    
    console.log('📋 Verificação de autenticação:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userEmail: session?.user?.email,
      userRole: session?.user ? (session.user as any).role : 'N/A',
      userId: session?.user ? (session.user as any).id : 'N/A',
    });
    
    if (!session?.user) {
      return { error: 'Não autenticado', status: 401 };
    }

    if ((session.user as any).role !== 'admin') {
      return { 
        error: 'Acesso negado - apenas admins', 
        status: 403,
        userRole: (session.user as any).role 
      };
    }

    return { 
      success: true, 
      user: session.user,
      userId: (session.user as any).id 
    };
  } catch (error) {
    console.error('❌ Erro na verificação de autenticação:', error);
    return { 
      error: 'Erro na autenticação', 
      status: 500,
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    };
  }
}


export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    console.log('🔍 PATCH /api/admin/users/[id] - Iniciando...');
    
    // Aguardar params se necessário (Next.js 13+ pode ser async)
    const params = await Promise.resolve(context.params);
    
    // Verificar se o params existe
    if (!params?.id) {
      console.log('❌ ID do usuário não fornecido');
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    const authResult = await checkAuth();
    
    if (!authResult.success) {
      console.log('❌ Falha na autenticação:', authResult.error);
      return NextResponse.json({ 
        error: authResult.error,
        details: authResult.details 
      }, { status: authResult.status });
    }

    let data;
    try {
      data = await request.json();
      console.log('📝 Dados recebidos:', data);
    } catch (parseError) {
      console.log('❌ Erro ao fazer parse do JSON:', parseError);
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const userId = params.id;

    // Não permitir alterar o próprio status
    if (userId === authResult.userId) {
      console.log('❌ Tentativa de alterar própria conta');
      return NextResponse.json(
        { error: 'Não é possível alterar seu próprio status' },
        { status: 400 }
      );
    }

    // Verificar se o usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, status: true, licenseStatus: true, trialEndsAt: true }
    });

    if (!existingUser) {
      console.log('❌ Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const updateData: any = {};
    
    // Apenas permitir alteração de status
    if (data.status !== undefined) {
      updateData.status = data.status;
      
      // Se aprovando usuário, definir trial
      if (data.status === 'active' && existingUser.licenseStatus === 'trial' && !existingUser.trialEndsAt) {
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 7); // 7 dias de trial
        updateData.trialEndsAt = trialEndsAt;
        console.log('✅ Definindo trial para usuário aprovado');
      }
    } else {
      return NextResponse.json({ error: 'Nenhum status fornecido para atualização' }, { status: 400 });
    }

    console.log('🔄 Atualizando usuário com dados:', updateData);

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        licenseStatus: true,
        trialEndsAt: true,
      },
    });

    const becameActive = existingUser.status !== 'active' && data.status === 'active';
    if (becameActive) {
      try {
        let planName: string | null = null;
        const approvalMode = existingUser.licenseStatus === 'trial' ? 'trial' : 'paid';

        if (approvalMode === 'paid') {
          const latestLicense = await prisma.license.findFirst({
            where: { userId: existingUser.id },
            include: { plan: { select: { displayName: true } } },
            orderBy: { createdAt: 'desc' },
          });
          planName = latestLicense?.plan?.displayName || null;
        }

        await sendEmail({
          to: existingUser.email,
          subject: '✅ Sua conta foi aprovada',
          html: getApprovalEmailTemplate(existingUser.name || 'Usuário', {
            approvalMode,
            planName,
          }),
        });
      } catch (emailError) {
        console.error('❌ Erro ao enviar email de aprovação:', emailError);
      }
    }

    console.log('✅ Usuário atualizado com sucesso');
    return NextResponse.json(user);
  } catch (error) {
    console.error('❌ Erro detalhado ao atualizar usuário:', {
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined,
      error
    });
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    console.log('🔍 PUT /api/admin/users/[id] - Iniciando...');
    
    const params = await Promise.resolve(context.params);
    
    if (!params?.id) {
      console.log('❌ ID do usuário não fornecido');
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    const authResult = await checkAuth();
    
    if (!authResult.success) {
      console.log('❌ Falha na autenticação:', authResult.error);
      return NextResponse.json({ 
        error: authResult.error,
        details: authResult.details 
      }, { status: authResult.status });
    }

    let data;
    try {
      data = await request.json();
      console.log('📝 Dados recebidos para edição:', data);
    } catch (parseError) {
      console.log('❌ Erro ao fazer parse do JSON:', parseError);
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const userId = params.id;
    const validatedData = updateUserSchema.parse(data);

    // Verificar se o usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true }
    });

    if (!existingUser) {
      console.log('❌ Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    // Verificar se o email já existe (se estiver sendo alterado)
    if (validatedData.email && validatedData.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: validatedData.email },
      });

      if (emailExists) {
        return NextResponse.json(
          { error: 'Já existe um usuário com este email' },
          { status: 400 }
        );
      }
    }

    // Preparar dados para atualização
    const updateData: any = {};
    
    if (validatedData.name) updateData.name = validatedData.name;
    if (validatedData.email) updateData.email = validatedData.email;
    if (validatedData.role) updateData.role = validatedData.role;
    if (validatedData.status) updateData.status = validatedData.status;
    if (validatedData.licenseStatus) updateData.licenseStatus = validatedData.licenseStatus;

    // Hash da nova senha se fornecida
    if (validatedData.password) {
      updateData.password = await bcrypt.hash(validatedData.password, 12);
    }

    // Se mudando para trial, definir data de expiração
    if (validatedData.licenseStatus === 'trial') {
      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 7);
      updateData.trialEndsAt = trialEndsAt;
    }

    console.log('🔄 Atualizando usuário com dados:', { ...updateData, password: updateData.password ? '[HIDDEN]' : undefined });

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        licenseStatus: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    console.log('✅ Usuário atualizado com sucesso');
    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('❌ Erro detalhado ao atualizar usuário:', {
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined,
      error
    });
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    console.log('🔍 DELETE /api/admin/users/[id] - Iniciando...');
    
    // Aguardar params se necessário (Next.js 13+ pode ser async)
    const params = await Promise.resolve(context.params);
    
    // Verificar se o params existe
    if (!params?.id) {
      console.log('❌ ID do usuário não fornecido');
      return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 });
    }

    const authResult = await checkAuth();
    
    if (!authResult.success) {
      console.log('❌ Falha na autenticação:', authResult.error);
      return NextResponse.json({ 
        error: authResult.error,
        details: authResult.details 
      }, { status: authResult.status });
    }

    const userId = params.id;

    // Não permitir deletar o próprio usuário
    if (userId === authResult.userId) {
      console.log('❌ Tentativa de deletar própria conta');
      return NextResponse.json(
        { error: 'Não é possível deletar sua própria conta' },
        { status: 400 }
      );
    }

    // Verificar se o usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true }
    });

    if (!existingUser) {
      console.log('❌ Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    console.log('🗑️ Deletando usuário:', existingUser.email);

    // Deletar o usuário (cascade vai deletar dados relacionados)
    await prisma.user.delete({
      where: { id: userId },
    });

    console.log('✅ Usuário deletado com sucesso');
    return NextResponse.json({ success: true, message: 'Usuário deletado com sucesso' });
  } catch (error) {
    console.error('❌ Erro detalhado ao deletar usuário:', {
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined,
      error
    });
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
