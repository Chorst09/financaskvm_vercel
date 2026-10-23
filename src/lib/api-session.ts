import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

export type SessionUser = {
  id: string;
  email: string | null;
  name: string;
  role: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    email: session.user.email || null,
    name: session.user.name || 'Usuario',
    role: ((session.user as any).role as string | undefined) || 'user',
  };
}

export async function ensureSessionUserExists(user: SessionUser): Promise<void> {
  const existing = await queryD1One('SELECT id FROM users WHERE id = ?', [user.id]);
  if (existing) return;

  if (!user.email) {
    throw new Error('Sessao sem email para criar usuario no D1');
  }

  const now = new Date().toISOString();
  await executeD1(
    `INSERT INTO users (id, email, name, role, status, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user.id, user.email.trim().toLowerCase(), user.name, user.role, 'active', now, now]
  );
}

