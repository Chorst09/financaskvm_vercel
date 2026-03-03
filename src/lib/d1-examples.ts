/**
 * Exemplos de uso do cliente D1
 * 
 * Copie e adapte esses exemplos para suas rotas API
 */

import {
  queryD1All,
  queryD1One,
  executeD1,
  testD1Connection,
  listD1Tables,
  countD1Records,
} from './d1-client';

// ============================================================================
// EXEMPLOS DE LEITURA
// ============================================================================

/**
 * Exemplo 1: Buscar todos os usuários
 */
export async function getAllUsers() {
  try {
    const users = await queryD1All('SELECT id, email, name FROM users LIMIT 10');
    return { success: true, data: users };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 2: Buscar um usuário por ID
 */
export async function getUserById(id: string) {
  try {
    const user = await queryD1One('SELECT * FROM users WHERE id = ?', [id]);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 3: Buscar usuários por email
 */
export async function getUserByEmail(email: string) {
  try {
    const user = await queryD1One(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 4: Buscar transações de um usuário
 */
export async function getUserTransactions(userId: string, limit = 50) {
  try {
    const transactions = await queryD1All(
      `SELECT * FROM transactions 
       WHERE userId = ? 
       ORDER BY date DESC 
       LIMIT ?`,
      [userId, limit]
    );
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 5: Buscar com filtros
 */
export async function searchTransactions(
  userId: string,
  startDate: string,
  endDate: string
) {
  try {
    const transactions = await queryD1All(
      `SELECT * FROM transactions 
       WHERE userId = ? AND date BETWEEN ? AND ?
       ORDER BY date DESC`,
      [userId, startDate, endDate]
    );
    return { success: true, data: transactions };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EXEMPLOS DE ESCRITA
// ============================================================================

/**
 * Exemplo 6: Criar um novo usuário
 */
export async function createUser(email: string, name: string, password: string) {
  try {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const result = await executeD1(
      `INSERT INTO users (id, email, name, password, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, email, name, password, now, now]
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, data: { id } };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 7: Atualizar usuário
 */
export async function updateUser(id: string, updates: Record<string, any>) {
  try {
    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ');
    const values = [...Object.values(updates), now, id];

    const result = await executeD1(
      `UPDATE users SET ${fields}, updatedAt = ? WHERE id = ?`,
      values
    );

    return { success: result.success, changes: result.changes };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 8: Deletar usuário
 */
export async function deleteUser(id: string) {
  try {
    const result = await executeD1('DELETE FROM users WHERE id = ?', [id]);
    return { success: result.success, changes: result.changes };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 9: Criar transação
 */
export async function createTransaction(
  userId: string,
  description: string,
  amount: number,
  type: string,
  date: string
) {
  try {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const result = await executeD1(
      `INSERT INTO transactions 
       (id, userId, description, amount, type, date, status, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, description, amount, type, date, 'completed', now, now]
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, data: { id } };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 10: Atualizar transação
 */
export async function updateTransaction(
  id: string,
  updates: Record<string, any>
) {
  try {
    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ');
    const values = [...Object.values(updates), now, id];

    const result = await executeD1(
      `UPDATE transactions SET ${fields}, updatedAt = ? WHERE id = ?`,
      values
    );

    return { success: result.success, changes: result.changes };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EXEMPLOS DE DIAGNÓSTICO
// ============================================================================

/**
 * Exemplo 11: Testar conexão
 */
export async function testConnection() {
  try {
    const isConnected = await testD1Connection();
    return { success: isConnected, message: isConnected ? 'Conectado' : 'Desconectado' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 12: Listar tabelas
 */
export async function getTables() {
  try {
    const tables = await listD1Tables();
    return { success: true, data: tables };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Exemplo 13: Contar registros
 */
export async function getTableCounts() {
  try {
    const tables = await listD1Tables();
    const counts: Record<string, number> = {};

    for (const table of tables) {
      counts[table] = await countD1Records(table);
    }

    return { success: true, data: counts };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EXEMPLOS DE ROTAS API
// ============================================================================

/**
 * Exemplo de rota API: GET /api/d1/users
 * 
 * pages/api/d1/users.ts
 */
export const exampleApiGetUsers = `
import { getAllUsers } from '@/lib/d1-examples';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const result = await getAllUsers();
  res.status(result.success ? 200 : 500).json(result);
}
`;

/**
 * Exemplo de rota API: POST /api/d1/users
 * 
 * pages/api/d1/users.ts
 */
export const exampleApiCreateUser = `
import { createUser } from '@/lib/d1-examples';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const result = await createUser(email, name, password);
  res.status(result.success ? 201 : 500).json(result);
}
`;

/**
 * Exemplo de rota API: GET /api/d1/test
 * 
 * pages/api/d1/test.ts
 */
export const exampleApiTest = `
import { testConnection, getTables, getTableCounts } from '@/lib/d1-examples';

export default async function handler(req, res) {
  try {
    const connection = await testConnection();
    const tables = await getTables();
    const counts = await getTableCounts();

    res.status(200).json({
      connection,
      tables,
      counts,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
`;
