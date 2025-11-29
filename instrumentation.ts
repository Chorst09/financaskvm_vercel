export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Apenas gerar Prisma Client em runtime, não durante build
    if (!process.env.SKIP_ENV_VALIDATION) {
      const { prisma } = await import('./src/lib/prisma');
      console.log('✅ Prisma Client inicializado');
    }
  }
}
