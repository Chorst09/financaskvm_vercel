import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserFamilies } from '@/lib/family-helper';

// GET - Listar famílias do usuário
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const families = await getUserFamilies(session.user.id);

    return NextResponse.json({
      families: families.map(f => ({
        familyId: f.familyId,
        name: f.family.name,
        description: f.family.description,
        role: f.role,
        joinedAt: f.joinedAt,
        membersCount: f.family.members.length,
        members: f.family.members.map(m => ({
          id: m.id,
          userId: m.userId,
          role: m.role,
          joinedAt: m.joinedAt,
          user: m.user
        }))
      }))
    });

  } catch (error) {
    console.error('Erro ao buscar famílias:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar famílias' },
      { status: 500 }
    );
  }
}
