import { executeD1, queryD1One } from './d1-client';

type SendResult =
  | { ok: true; messageId?: string; preview?: boolean }
  | { ok: false; preview?: boolean; error: string };

const GRAPH_API_VERSION = process.env.WHATSAPP_GRAPH_VERSION || 'v20.0';

/**
 * Normaliza um telefone para o formato E.164 sem o sinal de +.
 * Exemplos:
 *  - number: 11 98888-7777, countryCode: 55 -> 5511988887777
 *  - number: +1 (415) 555-0100 -> 14155550100
 */
export function normalizePhone(number: string, countryCode = '55'): string {
  const digits = String(number).replace(/\D/g, '');
  if (!digits) return '';

  // Remove prefixo 0 (discagem nacional) quando existir
  const trimmed = digits.startsWith('0') ? digits.replace(/^0+/, '') : digits;

  if (trimmed.startsWith(countryCode)) return trimmed;
  return `${countryCode}${trimmed}`;
}

/**
 * Garante a existência da tabela de inscrições de WhatsApp no D1.
 */
export async function ensureWhatsappTable() {
  await executeD1(
    `CREATE TABLE IF NOT EXISTS whatsapp_subscriptions (
      userId TEXT PRIMARY KEY,
      phone TEXT NOT NULL,
      countryCode TEXT DEFAULT '55',
      optIn INTEGER DEFAULT 0,
      verifiedAt TEXT,
      lastNotifiedAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );`
  );

  await executeD1(
    `CREATE INDEX IF NOT EXISTS idx_whatsapp_optin ON whatsapp_subscriptions(optIn);`
  );
}

export async function upsertWhatsappSubscription(params: {
  userId: string;
  phone: string;
  countryCode?: string;
  optIn?: boolean;
}) {
  const normalizedPhone = normalizePhone(params.phone, params.countryCode || '55');
  const now = new Date().toISOString();

  await ensureWhatsappTable();

  await executeD1(
    `INSERT INTO whatsapp_subscriptions (userId, phone, countryCode, optIn, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(userId) DO UPDATE SET
       phone = excluded.phone,
       countryCode = excluded.countryCode,
       optIn = excluded.optIn,
       updatedAt = excluded.updatedAt`,
    [params.userId, normalizedPhone, params.countryCode || '55', params.optIn ? 1 : 0, now, now]
  );

  return getWhatsappSubscription(params.userId);
}

export async function getWhatsappSubscription(userId: string) {
  await ensureWhatsappTable();

  const row = await queryD1One(
    `SELECT userId, phone, countryCode, optIn, verifiedAt, lastNotifiedAt, createdAt, updatedAt
     FROM whatsapp_subscriptions
     WHERE userId = ?
     LIMIT 1`,
    [userId]
  );

  if (!row) return null;

  return {
    userId: row.userId,
    phone: row.phone,
    countryCode: row.countryCode,
    optIn: Boolean(row.optIn),
    verifiedAt: row.verifiedAt || null,
    lastNotifiedAt: row.lastNotifiedAt || null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * Envia uma mensagem de texto simples pelo WhatsApp Cloud API.
 * Se as variáveis de ambiente não estiverem configuradas, retorna em modo preview (sem disparo real).
 */
export async function sendWhatsAppText(to: string, body: string): Promise<SendResult> {
  const token = process.env.WHATSAPP_TOKEN || process.env.WHATSAPP_API_TOKEN;
  const fromId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  const normalized = normalizePhone(to);

  if (!normalized) {
    return { ok: false, error: 'Telefone inválido ou não informado.' };
  }

  if (!token || !fromId) {
    console.warn('[WhatsApp] Variáveis de ambiente ausentes. Envio em modo preview.');
    console.info('[WhatsApp][Preview]', { to: normalized, body });
    return { ok: true, preview: true };
  }

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${fromId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: normalized,
        type: 'text',
        text: { body },
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const errorMsg =
      data?.error?.message ||
      data?.error?.error_user_msg ||
      `Falha ao enviar mensagem: status ${response.status}`;
    console.error('[WhatsApp] Erro ao enviar mensagem', errorMsg, data);
    return { ok: false, error: errorMsg };
  }

  return { ok: true, messageId: data?.messages?.[0]?.id };
}

export async function markWhatsappNotified(userId: string) {
  await ensureWhatsappTable();
  await executeD1(
    `UPDATE whatsapp_subscriptions
     SET lastNotifiedAt = ?, updatedAt = ?
     WHERE userId = ?`,
    [new Date().toISOString(), new Date().toISOString(), userId]
  );
}

