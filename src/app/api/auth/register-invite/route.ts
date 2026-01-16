import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * API especial para registro de usuários via convite
 * Diferenças do registro normal:
 * - Não precisa escolher plano
 * - Conta é aprovada automaticamente (status: active)
 * - Não envia email para admin
 * - Não cria trial
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Validações
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nome, email e senha são obrigatórios' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'A senha deve ter no mínimo 6 caracteres' },
        { status: 400 }
      );
    }

    // Verificar se email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Este email já está cadastrado' },
        { status: 400 }
      );
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário com status ATIVO (não precisa aprovação)
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'user',
        status: 'active', // ✅ Aprovado automaticamente
        licenseStatus: 'active', // ✅ Licença ativa (não é trial)
        licenseExpiry: null, // Sem expiração (acesso via compartilhamento)
        trialEndsAt: null, // Não é trial
      },
    });

    console.log('✅ Usuário criado via convite:', {
      id: user.id,
      email: user.email,
      status: user.status,
      licenseStatus: user.licenseStatus,
    });

    return NextResponse.json({
      success: true,
      message: 'Conta criada com sucesso',
      userId: user.id,
    });

  } catch (error) {
    console.error('❌ Erro ao criar usuário via convite:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
