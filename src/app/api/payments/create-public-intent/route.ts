import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { MercadoPagoConfig, Preference } from 'mercadopago';

// Inicializar Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || process.env.MERCADO_PAGO_ACCESS_TOKEN || '',
});

export async function POST(request: NextRequest) {
  try {
    const { planId, userEmail } = await request.json();

    console.log('[PUBLIC PAYMENT] Iniciando criação de preferência:', { planId, userEmail });

    if (!planId || !userEmail) {
      console.error('[PUBLIC PAYMENT] Parâmetros faltando:', { planId, userEmail });
      return NextResponse.json(
        { error: 'planId e userEmail são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se o token do Mercado Pago está configurado
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN || process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!mpToken) {
      console.error('[PUBLIC PAYMENT] MERCADOPAGO_ACCESS_TOKEN não configurado');
      return NextResponse.json(
        { error: 'Gateway de pagamento não configurado' },
        { status: 500 }
      );
    }

    console.log('[PUBLIC PAYMENT] Token MP configurado:', mpToken ? 'Sim' : 'Não');

    // Buscar o plano
    console.log('[PUBLIC PAYMENT] Buscando plano:', planId);
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      console.error('[PUBLIC PAYMENT] Plano não encontrado:', planId);
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    }

    console.log('[PUBLIC PAYMENT] Plano encontrado:', { id: plan.id, name: plan.name, price: plan.price });

    // Buscar usuário pelo email
    console.log('[PUBLIC PAYMENT] Buscando usuário:', userEmail);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      console.error('[PUBLIC PAYMENT] Usuário não encontrado:', userEmail);
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      );
    }

    console.log('[PUBLIC PAYMENT] Usuário encontrado:', { id: user.id, email: user.email });

    // Verificar se já existe uma licença pendente para este usuário e plano
    console.log('[PUBLIC PAYMENT] Verificando licença pendente...');
    let license = await prisma.license.findFirst({
      where: {
        userId: user.id,
        planId: planId,
        status: 'pending',
      },
    });

    // Se não existe, criar uma nova licença pendente
    if (!license) {
      console.log('[PUBLIC PAYMENT] Criando nova licença pendente');
      
      // Gerar chave temporária da licença
      const tempLicenseKey = `TEMP_${user.id.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;
      
      // Calcular data de expiração
      const startDate = new Date();
      const expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
      
      console.log('[PUBLIC PAYMENT] Dados da licença:', {
        userId: user.id,
        planId: planId,
        licenseKey: tempLicenseKey,
        startDate,
        expiryDate,
        paymentAmount: plan.price,
      });
      
      try {
        license = await prisma.license.create({
          data: {
            userId: user.id,
            planId: planId,
            licenseKey: tempLicenseKey,
            status: 'pending',
            startDate: startDate,
            expiryDate: expiryDate,
            paymentStatus: 'pending',
            paymentAmount: plan.price,
          },
        });
        console.log('[PUBLIC PAYMENT] Licença criada com sucesso:', license.id);
      } catch (dbError) {
        console.error('[PUBLIC PAYMENT] Erro ao criar licença no banco:', dbError);
        throw new Error(`Erro ao criar licença: ${dbError instanceof Error ? dbError.message : 'Erro desconhecido'}`);
      }
    } else {
      console.log('[PUBLIC PAYMENT] Licença pendente já existe:', license.id);
    }

    console.log('[PUBLIC PAYMENT] Licença:', license.id);

    // Criar preferência de pagamento no Mercado Pago
    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_URL || 'https://financaszen.com.br';

    const preferenceData = {
      items: [
        {
          id: plan.id,
          title: plan.displayName,
          description: `Licença ${plan.displayName} - ${plan.durationDays} dias`,
          quantity: 1,
          unit_price: plan.price,
          currency_id: 'BRL',
        },
      ],
      payer: {
        email: userEmail,
        name: user.name || undefined,
      },
      back_urls: {
        success: `${baseUrl}/checkout-result/success?licenseId=${license.id}`,
        failure: `${baseUrl}/checkout-result/failure`,
        pending: `${baseUrl}/checkout-result/pending`,
      },
      auto_return: 'approved' as const,
      notification_url: `${baseUrl}/api/webhooks/mercadopago`,
      external_reference: license.id,
      metadata: {
        license_id: license.id,
        user_id: user.id,
        plan_id: plan.id,
      },
    };

    console.log('[PUBLIC PAYMENT] Criando preferência no Mercado Pago:', {
      planId: plan.id,
      price: plan.price,
      licenseId: license.id,
      baseUrl,
    });

    try {
      const preference = new Preference(client);
      const result = await preference.create({ body: preferenceData });

      console.log('[PUBLIC PAYMENT] Preferência criada com sucesso:', result.id);

      return NextResponse.json({
        preferenceId: result.id,
        initPoint: result.init_point,
        licenseId: license.id,
      });
    } catch (mpError) {
      console.error('[PUBLIC PAYMENT] Erro ao criar preferência no Mercado Pago:', mpError);
      throw new Error(`Erro no Mercado Pago: ${mpError instanceof Error ? mpError.message : 'Erro desconhecido'}`);
    }
  } catch (error) {
    console.error('[PUBLIC PAYMENT] Erro geral:', error);
    console.error('[PUBLIC PAYMENT] Stack trace:', error instanceof Error ? error.stack : 'N/A');
    return NextResponse.json(
      { 
        error: 'Erro ao criar preferência de pagamento',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
