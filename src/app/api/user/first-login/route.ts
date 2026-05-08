import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    // Para usuários de fallback, sempre retornar false (não é primeiro login)
    const userId = (session.user as any).id;
    
    // Se for usuário de fallback (IDs 1 ou 2), não é primeiro login
    if (userId === '1' || userId === '2') {
      return NextResponse.json({ isFirstLogin: false });
    }

    // Para usuários do banco, verificar se existe conexão com Google Drive
    // Por enquanto, sempre retornar false para evitar erros
    return NextResponse.json({ isFirstLogin: false });
    
  } catch (error) {
    console.error('Erro ao verificar primeiro login:', error);
    return NextResponse.json({ isFirstLogin: false });
  }
}
