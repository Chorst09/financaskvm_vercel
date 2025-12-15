import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

export async function GET(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    console.log('🔍 GET /api/admin/users/[id] - Iniciando...');
    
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
    console.log('🔍 Buscando usuário:', userId);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        licenseStatus: true,
        licenseExpiry: true,
        trialEndsAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      console.log('❌ Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    console.log('✅ Usuário encontrado:', user.email);
    return NextResponse.json(user);
  } catch (error) {
    console.error('❌ Erro detalhado ao buscar usuário:', {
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
      select: { id: true, licenseStatus: true, trialEndsAt: true }
    });

    if (!existingUser) {
      console.log('❌ Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const updateData: any = {};
    
    // Atualizar campos básicos
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.licenseStatus !== undefined) updateData.licenseStatus = data.licenseStatus;
    if (data.licenseExpiry !== undefined) updateData.licenseExpiry = new Date(data.licenseExpiry);
    
    if (data.status !== undefined) {
      updateData.status = data.status;
      
      // Se aprovando usuário, definir trial
      if (data.status === 'active' && existingUser.licenseStatus === 'trial' && !existingUser.trialEndsAt) {
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 7); // 7 dias de trial
        updateData.trialEndsAt = trialEndsAt;
        console.log('✅ Definindo trial para usuário aprovado');
      }
    }

    console.log('🔄 Atualizando usuário com dados:', updateData);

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
        licenseExpiry: true,
        trialEndsAt: true,
      },
    });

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
