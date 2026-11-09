import { PrismaClient } from '@prisma/client';

const getDatabaseUrl = () => {
  if (process.env.CLOUDFLARE_D1_DATABASE_ID || process.env.DATABASE_PROVIDER === 'd1') {
    throw new Error(
      'Cloudflare D1 detectado, mas o runtime atual usa Prisma + PostgreSQL.'
    );
  }

  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  
  if (process.env.CI || process.env.SKIP_ENV_VALIDATION === 'true') {
    console.log('⚠️ Usando DATABASE_URL dummy para build');
    return 'postgresql://user:password@localhost:5432/dummy';
  }
  
  throw new Error('DATABASE_URL não está definida nas variáveis de ambiente');
};

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const centralPrisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = centralPrisma;

// Financial delegates resolve the authenticated family on every operation.
export { requestPrisma as prisma } from "./tenancy/request-prisma";
