import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// API de teste sem autenticação - APENAS para desenvolvimento
export async function GET() {
  try {
    console.log('🔍 TEST GET /api/test-admin/users - Listando usuários...');

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        licenseStatus: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`✅ Encontrados ${users.length} usuários`);
    return NextResponse.json({ users });
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}