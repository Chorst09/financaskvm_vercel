import { MercadoPagoConfig, Preference, Payment, PreApproval } from 'mercadopago';
import crypto from 'crypto';

// Verificar se as variáveis estão definidas (não quebrar o build se não estiverem)
const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

if (!accessToken) {
  console.warn('MERCADOPAGO_ACCESS_TOKEN não está definido. Funcionalidades de pagamento não estarão disponíveis.');
}

// Configurar cliente do Mercado Pago (apenas se o token estiver disponível)
let client: MercadoPagoConfig | null = null;
let preference: Preference | null = null;
let payment: Payment | null = null;
let preApproval: PreApproval | null = null;

if (accessToken) {
  client = new MercadoPagoConfig({
    accessToken: accessToken,
    options: {
      timeout: 5000,
    }
  });
  
  preference = new Preference(client);
  payment = new Payment(client);
  preApproval = new PreApproval(client);
}

export { preference, payment, preApproval };

// Configurações para o Brasil
export const MERCADOPAGO_CONFIG = {
  currency: 'BRL',
  country: 'BR',
  locale: 'pt-BR',
  paymentMethods: {
    excluded_payment_methods: [], // Não excluir nenhum método
    excluded_payment_types: [], // Não excluir nenhum tipo
    installments: 12, // Até 12 parcelas
  },
};

// Função para criar preferência de pagamento
export async function createPaymentPreference(
  title: string,
  amount: number,
  quantity: number = 1,
  metadata?: Record<string, any>
) {
  console.log('[MP] Iniciando criação de preferência de pagamento');
  console.log('[MP] Parâmetros:', { title, amount, quantity, metadata });
  
  if (!preference) {
    console.error('[MP] Preference client não está configurado');
    throw new Error('Mercado Pago não configurado - preference client não disponível');
  }

  try {
    // Determinar URL base: NEXTAUTH_URL é a fonte de verdade (definida no .env de cada ambiente)
    // Jamais usar URL hardcoded — o domínio muda entre dev/staging/prod
    let baseUrl = (process.env.NEXTAUTH_URL || process.env.APP_URL || '').trim();
    
    if (!baseUrl) {
      // Último recurso apenas para desenvolvimento local
      baseUrl = process.env.NODE_ENV === 'production'
        ? (() => { throw new Error('NEXTAUTH_URL não definida em produção'); })()
        : 'http://localhost:3000';
    }
    
    // Remover barra final para evitar double-slash nas URLs construídas
    baseUrl = baseUrl.replace(/\/$/, '');
    
    console.log('[MP] Ambiente:', { NODE_ENV: process.env.NODE_ENV });
    console.log('[MP] Base URL determinada:', baseUrl);
    
    // Validar formato
    if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
      throw new Error(`URL base inválida: ${baseUrl}. Deve começar com http:// ou https://`);
    }

    // Construir URLs de retorno
    const backUrls = {
      success: `${baseUrl}/checkout-result/success`,
      failure: `${baseUrl}/checkout-result/failure`,
      pending: `${baseUrl}/checkout-result/pending`,
    };
    
    const notificationUrl = `${baseUrl}/api/webhooks/mercadopago`;
    
    console.log('[MP] URLs de retorno:', backUrls);
    console.log('[MP] URL de notificação:', notificationUrl);

    const preferenceData = {
      items: [
        {
          id: metadata?.planId || 'license',
          title,
          quantity,
          unit_price: amount,
          currency_id: 'BRL',
        }
      ],
      payer: {
        email: metadata?.userEmail,
        name: metadata?.userName || 'Cliente',
      },
      payment_methods: {
        excluded_payment_methods: [],
        excluded_payment_types: [],
        installments: 12,
      },
      back_urls: backUrls,
      notification_url: notificationUrl,
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        expectedAmount: amount,
        expectedCurrency: 'BRL',
        created_at: new Date().toISOString(),
      },
    };

    console.log('[MP] Dados da preferência:', JSON.stringify(preferenceData, null, 2));

    const result = await preference.create({ body: preferenceData });
    console.log('[MP] Preferência criada com sucesso:', result.id);
    return result;
  } catch (error) {
    console.error('[MP] Erro ao criar preferência de pagamento:', error);
    if (error instanceof Error) {
      console.error('[MP] Stack trace:', error.stack);
    }
    throw error;
  }
}

// Função para buscar informações de um pagamento
export async function getPaymentInfo(paymentId: string) {
  if (!payment) {
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const result = await payment.get({ id: paymentId });
    return result;
  } catch (error) {
    console.error('Erro ao buscar informações do pagamento:', error);
    throw error;
  }
}

// Função para criar pagamento direto (Checkout API)
export async function createDirectPayment(
  token: string,
  amount: number,
  installments: number,
  payerInfo: {
    email: string;
    firstName: string;
    lastName: string;
    identification: {
      type: string;
      number: string;
    };
  },
  metadata?: Record<string, any>
) {
  if (!payment) {
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const paymentData = {
      transaction_amount: amount,
      token,
      installments,
      payment_method_id: metadata?.paymentMethodId || 'visa',
      payer: {
        email: payerInfo.email,
        first_name: payerInfo.firstName,
        last_name: payerInfo.lastName,
        identification: {
          type: payerInfo.identification.type,
          number: payerInfo.identification.number,
        },
      },
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        created_at: new Date().toISOString(),
      },
    };

    const result = await payment.create({ body: paymentData });
    return result;
  } catch (error) {
    console.error('Erro ao criar pagamento direto:', error);
    throw error;
  }
}

// Função para criar pagamento PIX
export async function createPixPayment(
  amount: number,
  payerEmail: string,
  description: string,
  metadata?: Record<string, any>
) {
  console.log('[MP-PIX] Iniciando criação de pagamento PIX');
  console.log('[MP-PIX] Parâmetros:', { amount, payerEmail, description, metadata });
  
  if (!payment) {
    console.error('[MP-PIX] Payment client não está configurado');
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const paymentData = {
      transaction_amount: amount,
      description,
      payment_method_id: 'pix',
      payer: {
        email: payerEmail,
        first_name: metadata?.userName?.split(' ')[0] || 'Cliente',
        last_name: metadata?.userName?.split(' ').slice(1).join(' ') || 'Mercado Pago',
      },
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        created_at: new Date().toISOString(),
      },
    };

    console.log('[MP-PIX] Dados do pagamento:', JSON.stringify(paymentData, null, 2));

    const result = await payment.create({ body: paymentData });
    console.log('[MP-PIX] Pagamento PIX criado com sucesso:', result.id);
    return result;
  } catch (error) {
    console.error('[MP-PIX] Erro ao criar pagamento PIX:', error);
    if (error instanceof Error) {
      console.error('[MP-PIX] Stack trace:', error.stack);
    }
    throw error;
  }
}

// Função para verificar webhook do Mercado Pago
export function verifyMercadoPagoWebhook(
  xSignature: string,
  xRequestId: string,
  dataId: string,
  secret: string
): boolean {
  try {
    if (!xSignature || !xRequestId || !dataId || !secret) {
      return false;
    }

    // Exemplo de header: "ts=1711111111,v1=abcdef123456..."
    const parsedHeader = xSignature
      .split(',')
      .map((part) => part.trim())
      .reduce<Record<string, string>>((acc, part) => {
        const [key, value] = part.split('=');
        if (key && value) {
          acc[key] = value;
        }
        return acc;
      }, {});

    const ts = parsedHeader.ts;
    const receivedSignature = parsedHeader.v1;

    if (!ts || !receivedSignature) {
      return false;
    }

    // Formato oficial do manifest para webhooks do Mercado Pago
    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(receivedSignature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch (error) {
    console.error('Erro ao verificar webhook do Mercado Pago:', error);
    return false;
  }
}

// Função para formatar valor para exibição
export function formatCurrency(amount: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Função para validar status de pagamento
export function isPaymentApproved(status: string): boolean {
  return status === 'approved';
}

export function isPaymentPending(status: string): boolean {
  return ['pending', 'in_process', 'in_mediation'].includes(status);
}

export function isPaymentRejected(status: string): boolean {
  return ['rejected', 'cancelled'].includes(status);
}

// Tipos para TypeScript
export interface PaymentStatus {
  id: string;
  status: string;
  status_detail: string;
  external_reference: string;
  transaction_amount: number;
  date_created: string;
  date_approved?: string;
  payer: {
    email: string;
    identification?: {
      type: string;
      number: string;
    };
  };
  payment_method_id: string;
  payment_type_id: string;
  metadata?: Record<string, any>;
}

// ─── Subscription / PreApproval ───────────────────────────────────────────────

/**
 * Cria uma assinatura (PreApproval) com período de trial gratuito de 7 dias.
 * O cartão é vinculado no ato do cadastro e a primeira cobrança ocorre
 * somente após o trial expirar.
 *
 * Ref: https://www.mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval/post
 */
export async function createTrialSubscription(params: {
  planId: string;
  planTitle: string;
  amount: number;       // valor cobrado APÓS o trial (por mês)
  userId: string;
  userEmail: string;
  userName?: string;
  trialDays?: number;   // padrão: 7
  orderId: string;
}) {
  if (!preApproval) {
    throw new Error('Mercado Pago não configurado — preApproval client indisponível');
  }
  if (!client) {
    throw new Error('Mercado Pago não configurado — client indisponível');
  }

  const trialDays = params.trialDays ?? 7;

  const baseUrl = (process.env.NEXTAUTH_URL || process.env.APP_URL || '').trim().replace(/\/$/, '');
  if (!baseUrl) throw new Error('NEXTAUTH_URL não definida');

  const backUrl      = `${baseUrl}/checkout-result/subscription`;
  const notifyUrl    = `${baseUrl}/api/webhooks/mercadopago-subscription`;

  // Datas ISO para o trial
  const now          = new Date();
  const trialEnd     = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

  const body: any = {
    back_url:              backUrl,
    reason:                `${params.planTitle} — Finanças Zen (7 dias grátis)`,
    auto_recurring: {
      frequency:           1,
      frequency_type:      'months',
      transaction_amount:  params.amount,
      currency_id:         'BRL',
      free_trial: {
        frequency:         trialDays,
        frequency_type:    'days',
      },
    },
    payer_email:           params.userEmail,
    external_reference:    params.orderId,
    notification_url:      notifyUrl,
    metadata: {
      userId:    params.userId,
      planId:    params.planId,
      userEmail: params.userEmail,
      orderId:   params.orderId,
      trialDays,
    },
  };

  console.log('[MP-TRIAL] Criando assinatura trial:', JSON.stringify(body, null, 2));

  const result = await preApproval.create({ body });

  console.log('[MP-TRIAL] Assinatura criada:', result.id, '— init_point:', result.init_point);
  return result;
}

/**
 * Busca informações de uma assinatura (PreApproval) pelo id.
 */
export async function getSubscriptionInfo(preApprovalId: string) {
  if (!preApproval) throw new Error('Mercado Pago não configurado — preApproval client indisponível');
  const result = await preApproval.get({ id: preApprovalId });
  return result;
}

// Status helpers para subscriptions
export function isSubscriptionAuthorized(status: string): boolean {
  return status === 'authorized';
}

export function isSubscriptionPaused(status: string): boolean {
  return status === 'paused';
}

export function isSubscriptionCancelled(status: string): boolean {
  return ['cancelled', 'cancelled_by_collector'].includes(status);
}
