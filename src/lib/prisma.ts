import { PrismaClient } from '@prisma/client';

// Durante o build, usar uma URL dummy se DATABASE_URL não estiver definida
const getDatabaseUrl = () => {
  if (process.env.CLOUDFLARE_D1_DATABASE_ID || process.env.DATABASE_PROVIDER === 'd1') {
    throw new Error(
      'Cloudflare D1 detectado, mas o runtime atual usa Prisma + PostgreSQL. Siga docs/VERCEL_D1_PREPARACAO.md para migracao.'
    );
  }

  // Se DATABASE_URL existe, usar ela
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  
  // Durante o build (Vercel, Netlify, CI), usar URL dummy
  if (
    process.env.VERCEL_ENV === 'production' || 
    process.env.CI || 
    process.env.NETLIFY ||
    process.env.SKIP_ENV_VALIDATION === 'true'
  ) {
    console.log('⚠️ Usando DATABASE_URL dummy para build');
    return 'postgresql://user:password@localhost:5432/dummy?schema=public';
  }
  
  throw new Error('DATABASE_URL não está definida nas variáveis de ambiente');
};

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
