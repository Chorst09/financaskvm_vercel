/**
 * Adapter D1 para NextAuth
 * Permite usar Cloudflare D1 com NextAuth sem Prisma
 */

import { queryD1All, queryD1One, executeD1 } from './d1-client';
import bcrypt from 'bcryptjs';

export interface D1User {
  id: string;
  email: string;
  name: string | null;
  password: string | null;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Buscar usuário por email
 */
export async function findUserByEmail(email: string): Promise<D1User | null> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const result = await queryD1One(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [normalizedEmail]
    );
    return result || null;
  } catch (error) {
    console.error('Error finding user by email:', error);
    return null;
  }
}

/**
 * Buscar usuário por ID
 */
export async function findUserById(id: string): Promise<D1User | null> {
  try {
    const result = await queryD1One(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return result || null;
  } catch (error) {
    console.error('Error finding user by id:', error);
    return null;
  }
}

/**
 * Verificar senha do usuário
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
}

/**
 * Hash de senha
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    return await bcrypt.hash(password, 10);
  } catch (error) {
    console.error('Error hashing password:', error);
    throw error;
  }
}

/**
 * Criar novo usuário
 */
export async function createUser(
  email: string,
  name: string,
  password: string
): Promise<D1User | null> {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    // Verificar se usuário já existe
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      throw new Error('User already exists');
    }

    // Hash da senha
    const hashedPassword = await hashPassword(password);

    // Criar usuário
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await executeD1(
      `INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, normalizedEmail, name, hashedPassword, 'user', 'active', now, now]
    );

    return {
      id,
      email: normalizedEmail,
      name,
      password: hashedPassword,
      role: 'user',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
}

/**
 * Atualizar usuário
 */
export async function updateUser(
  id: string,
  updates: Partial<D1User>
): Promise<boolean> {
  try {
    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter((key) => key !== 'id' && key !== 'createdAt')
      .map((key) => `${key} = ?`)
      .join(', ');

    if (!fields) {
      return false;
    }

    const values = Object.values(updates).filter(
      (_, index) => !['id', 'createdAt'].includes(Object.keys(updates)[index])
    );

    await executeD1(
      `UPDATE users SET ${fields}, updatedAt = ? WHERE id = ?`,
      [...values, now, id]
    );

    return true;
  } catch (error) {
    console.error('Error updating user:', error);
    return false;
  }
}

/**
 * Deletar usuário
 */
export async function deleteUser(id: string): Promise<boolean> {
  try {
    await executeD1('DELETE FROM users WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    return false;
  }
}

/**
 * Criar sessão
 */
export async function createSession(
  userId: string,
  sessionToken: string,
  expires: Date
): Promise<boolean> {
  try {
    const id = crypto.randomUUID();

    await executeD1(
      `INSERT INTO sessions (id, sessionToken, userId, expires)
       VALUES (?, ?, ?, ?)`,
      [id, sessionToken, userId, expires.toISOString()]
    );

    return true;
  } catch (error) {
    console.error('Error creating session:', error);
    return false;
  }
}

/**
 * Buscar sessão
 */
export async function findSession(sessionToken: string) {
  try {
    const result = await queryD1One(
      'SELECT * FROM sessions WHERE sessionToken = ?',
      [sessionToken]
    );
    return result || null;
  } catch (error) {
    console.error('Error finding session:', error);
    return null;
  }
}

/**
 * Deletar sessão
 */
export async function deleteSession(sessionToken: string): Promise<boolean> {
  try {
    await executeD1('DELETE FROM sessions WHERE sessionToken = ?', [
      sessionToken,
    ]);
    return true;
  } catch (error) {
    console.error('Error deleting session:', error);
    return false;
  }
}

/**
 * Limpar sessões expiradas
 */
export async function deleteExpiredSessions(): Promise<number> {
  try {
    const now = new Date().toISOString();
    const result = await executeD1(
      'DELETE FROM sessions WHERE expires < ?',
      [now]
    );
    return result.changes || 0;
  } catch (error) {
    console.error('Error deleting expired sessions:', error);
    return 0;
  }
}
