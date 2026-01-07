import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Simple login test...');
    
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json({
        success: false,
        error: 'Email e senha são obrigatórios'
      }, { status: 400 });
    }

    console.log('🔍 Procurando usuário:', email);
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        role: true,
        status: true,
        licenseStatus: true
      }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado:', email);
      return NextResponse.json({
        success: false,
        error: 'Usuário não encontrado'
      }, { status: 404 });
    }

    console.log('👤 Usuário encontrado:', {
      email: user.email,
      status: user.status,
      role: user.role,
      hasPassword: !!user.password
    });

    if (!user.password) {
      return NextResponse.json({
        success: false,
        error: 'Usuário não tem senha configurada'
      }, { status: 400 });
    }

    // Verificar senha
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    console.log('🔐 Senha válida:', isValidPassword);

    if (!isValidPassword) {
      return NextResponse.json({
        success: false,
        error: 'Senha incorreta'
      }, { status: 401 });
    }

    // Verificar status
    if (user.status !== 'active') {
      return NextResponse.json({
        success: false,
        error: `Usuário não está ativo. Status: ${user.status}`
      }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      message: 'Login realizado com sucesso!',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        licenseStatus: user.licenseStatus
      }
    });

  } catch (error) {
    console.error('❌ Erro no login simples:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      details: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}