import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Verificar variáveis de ambiente críticas
    const envCheck = {
      DATABASE_URL: !!process.env.DATABASE_URL,
      MERCADOPAGO_ACCESS_TOKEN: !!process.env.MERCADOPAGO_ACCESS_TOKEN,
      NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY: !!process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY,
      NEXTAUTH_URL: process.env.NEXTAUTH_URL,
      NODE_ENV: process.env.NODE_ENV,
    };

    // Testar conexão com banco
    let dbStatus = 'unknown';
    try {
      const { prisma } = await import('@/lib/prisma');
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = 'connected';
    } catch (error) {
      dbStatus = `error: ${error instanceof Error ? error.message : 'unknown'}`;
    }

    // Testar busca de planos
    let plansStatus = 'unknown';
    let plansCount = 0;
    try {
      const { prisma } = await import('@/lib/prisma');
      const plans = await prisma.licensePlan.findMany({
        where: { isActive: true }
      });
      plansCount = plans.length;
      plansStatus = 'success';
    } catch (error) {
      plansStatus = `error: ${error instanceof Error ? error.message : 'unknown'}`;
    }

    return NextResponse.json({
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
      envVariables: envCheck,
      database: {
        status: dbStatus,
      },
      plans: {
        status: plansStatus,
        count: plansCount,
      },
      mercadoPago: {
        configured: !!process.env.MERCADOPAGO_ACCESS_TOKEN,
        publicKeyConfigured: !!process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY,
      }
    });

  } catch (error) {
    console.error('Erro no debug:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}