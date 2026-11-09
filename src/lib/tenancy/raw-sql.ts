import { financialTables } from './models';
import { assertSchemaName } from './policy';

// Tokenize quoted literals, comments and identifiers so user data inside SQL
// literals never gets mistaken for a table name. Parameters remain parameters.
const tokens = /'(?:''|[^'])*'|--[^\n]*|\/\*[\s\S]*?\*\/|"(?:""|[^"])*"|[A-Za-z_][A-Za-z0-9_]*|\s+|./g;
const tableSet = new Set<string>(financialTables);
export function hasFinancialTables(sql: string) {
  const parts: string[] = sql.match(tokens) || [];
  return parts.some(token => tableSet.has(token.replace(/^"|"$/g, '')));
}

export function scopeFinancialSql(sql: string, params: unknown[], schemaName: string, familyId: string) {
  assertSchemaName(schemaName);
  const parts: string[] = sql.match(tokens) || [];
  // Existing SQL uses unqualified table names or public.table. Alias references
  // (transactions.id) must be qualified identically to their FROM target.
  for (let i = 0; i < parts.length; i++) {
    const name = parts[i].replace(/^"|"$/g, '');
    if (!tableSet.has(name)) continue;
    if (parts[i - 1] === '.') {
      if (!['public', '"public"'].includes(parts[i - 2])) {
        throw new Error('Schema financeiro explícito não permitido');
      }
      parts[i - 2] = `"${schemaName}"`;
      parts[i] = `"${name}"`;
    } else {
      parts[i] = `"${schemaName}"."${name}"`;
    }
  }
  // Mask literals/comments during predicate rewriting as well.
  const literals: string[] = [];
  const scoped = parts.map(part => {
    if (part.startsWith("'") || part.startsWith('--') || part.startsWith('/*')) {
      literals.push(part);
      return `__tenant_literal_${literals.length - 1}__`;
    }
    return part;
  }).join('');
  const restore = (value: string) => value.replace(/__tenant_literal_(\d+)__/g, (_, index) => literals[Number(index)]);
  // Only replace equality predicates, never INSERT values/UPDATE assignments.
  const predicateStart = scoped.search(/\bWHERE\b/i);
  if (predicateStart < 0) return { sql: restore(scoped), params };
  const head = scoped.slice(0, predicateStart);
  const tail = scoped.slice(predicateStart).replace(
    /(?:\b[a-zA-Z_][a-zA-Z0-9_]*\.)?"userId"\s*=\s*\$\d+\b/g,
    match => `(${match.slice(0, match.indexOf('='))} IN (SELECT id FROM public.users WHERE "familyId" = $${params.length + 1}) AND ${match.match(/\$\d+/)![0]}::text IS NOT NULL)`,
  );
  return { sql: restore(head + tail), params: tail === scoped.slice(predicateStart) ? params : [...params, familyId] };
}
