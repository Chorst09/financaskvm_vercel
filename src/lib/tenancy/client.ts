import { PrismaClient } from "../../generated/tenant-client";
import { assertSchemaName } from "./policy";

// No unbounded cache of pools: each operation owns a client and closes it.
// A process-wide semaphore bounds simultaneous PostgreSQL connections.
let active = 0;
const waiting: Array<() => void> = [];
const MAX_ACTIVE = 10;
async function acquire() {
  if (active < MAX_ACTIVE) { active++; return; }
  if (waiting.length >= 100) throw new Error("Limite de consultas simultâneas atingido");
  await new Promise<void>(resolve => waiting.push(resolve));
}
function release() {
  const next = waiting.shift();
  if (next) next(); else active--;
}
export function tenantDatabaseUrl(schemaName: string) {
  assertSchemaName(schemaName);
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set("schema", schemaName);
  url.searchParams.set("connection_limit", "1");
  return url.toString();
}
export async function withTenantPrisma<T>(schemaName: string, action: (client: PrismaClient) => Promise<T>): Promise<T> {
  const url = tenantDatabaseUrl(schemaName);
  await acquire();
  let client: PrismaClient | undefined;
  try {
    client = new PrismaClient({ datasources: { db: { url } } });
    return await action(client);
  } finally { try { await client?.$disconnect(); } finally { release(); } }
}
