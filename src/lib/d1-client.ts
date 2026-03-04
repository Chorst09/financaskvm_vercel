/**
 * Cliente Cloudflare D1
 * Fornece interface para executar queries no banco de dados distribuído
 */

interface D1QueryResult {
  success: boolean;
  results?: any[];
  meta?: {
    changes?: number;
    last_row_id?: number;
    changed_db?: boolean;
  };
  error?: string;
}

interface D1ExecuteResult {
  success: boolean;
  changes?: number;
  error?: string;
}

/**
 * Executar query genérica no D1
 */
export async function queryD1(
  sql: string,
  params?: any[]
): Promise<D1QueryResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId =
    process.env.CLOUDFLARE_D1_DATABASE_ID || process.env.CLOUDFLARE_DATABASE_ID;
  const apiToken =
    process.env.CLOUDFLARE_D1_API_TOKEN || process.env.CLOUDFLARE_D1_TOKEN;

  if (!accountId || !databaseId || !apiToken) {
    console.error('D1 credentials missing:', {
      accountId: !!accountId,
      databaseId: !!databaseId,
      apiToken: !!apiToken,
    });
    return {
      success: false,
      error: 'D1 credentials not configured. Check environment variables.',
    };
  }

  const MAX_RETRIES = 2;
  const TIMEOUT_MS = 20000;

  const shouldRetry = (errorMsg: string) =>
    /network connection lost|network|fetch failed|timeout|timed out|internal error/i.test(errorMsg);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sql,
            params: params || [],
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok || data?.success === false || (Array.isArray(data?.errors) && data.errors.length > 0)) {
        const errorMsg =
          data?.errors?.[0]?.message ||
          data?.result?.[0]?.errors?.[0]?.message ||
          'Query failed';

        if (attempt < MAX_RETRIES && shouldRetry(errorMsg)) {
          continue;
        }

        console.error('D1 Query Error:', {
          status: response.status,
          error: errorMsg,
          sql: sql.substring(0, 100),
        });
        return {
          success: false,
          error: errorMsg,
        };
      }

      const firstResult = data?.result?.[0];

      return {
        success: true,
        results: firstResult?.results || [],
        meta: firstResult?.meta,
      };
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? error.name === 'AbortError'
            ? `Request timed out after ${TIMEOUT_MS}ms`
            : error.message
          : 'Unknown error';

      if (attempt < MAX_RETRIES && shouldRetry(errorMsg)) {
        continue;
      }

      console.error('D1 Connection Error:', errorMsg);
      return {
        success: false,
        error: errorMsg,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    success: false,
    error: 'Query failed after retries',
  };
}

/**
 * Executar query e retornar primeira linha
 */
export async function queryD1One(
  sql: string,
  params?: any[]
): Promise<any | null> {
  const result = await queryD1(sql, params);
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.results?.[0] || null;
}

/**
 * Executar query e retornar todas as linhas
 */
export async function queryD1All(
  sql: string,
  params?: any[]
): Promise<any[]> {
  const result = await queryD1(sql, params);
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.results || [];
}

/**
 * Executar query de escrita (INSERT, UPDATE, DELETE)
 */
export async function executeD1(
  sql: string,
  params?: any[]
): Promise<D1ExecuteResult> {
  const result = await queryD1(sql, params);
  return {
    success: result.success,
    changes: result.meta?.changes || 0,
    error: result.error,
  };
}

/**
 * Verificar conexão com D1
 */
export async function testD1Connection(): Promise<boolean> {
  try {
    const result = await queryD1('SELECT 1 as test;');
    return result.success;
  } catch {
    return false;
  }
}

/**
 * Listar todas as tabelas
 */
export async function listD1Tables(): Promise<string[]> {
  try {
    const result = await queryD1All(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
    );
    return result.map((row) => row.name);
  } catch {
    return [];
  }
}

/**
 * Obter informações de uma tabela
 */
export async function getD1TableInfo(tableName: string): Promise<any[]> {
  try {
    return await queryD1All(`PRAGMA table_info(${tableName});`);
  } catch {
    return [];
  }
}

/**
 * Contar registros em uma tabela
 */
export async function countD1Records(tableName: string): Promise<number> {
  try {
    const result = await queryD1One(
      `SELECT COUNT(*) as count FROM ${tableName};`
    );
    return result?.count || 0;
  } catch {
    return 0;
  }
}
