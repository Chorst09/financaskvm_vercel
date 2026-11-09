import { addDays, differenceInCalendarDays, format, startOfDay } from 'date-fns';
import { NextResponse } from 'next/server';

import { queryD1All } from '@/lib/d1-client';
import { withUserFinancialPrisma } from '@/lib/tenancy/background';
import {
  ensureWhatsappTable,
  markWhatsappNotified,
  sendWhatsAppText,
} from '@/lib/whatsapp';

const HORIZON_DUE_DAYS = Number(process.env.WHATSAPP_DUE_DAYS || 7);
const HORIZON_MAINTENANCE_DAYS = Number(process.env.WHATSAPP_MAINT_DAYS || 30);
const CARD_LIMIT_THRESHOLD = Number(process.env.WHATSAPP_CARD_THRESHOLD || 0.8);

type DueAlert = {
  description: string;
  category?: string | null;
  amount: number;
  dueDate: Date;
  daysDiff: number;
};

type CardAlert = {
  name: string;
  limit: number;
  currentBalance: number;
  utilization: number;
  dueDay?: number | null;
};

type MaintenanceAlert = {
  title: string;
  date: Date;
  vehicle?: string | null;
  type?: string | null;
  daysDiff: number;
};

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    value
  );

async function getSubscribers() {
  await ensureWhatsappTable();

  return queryD1All(
    `SELECT ws.userId, ws.phone, u.name
     FROM whatsapp_subscriptions ws
     JOIN users u ON u.id = ws.userId
     WHERE ws.optIn = 1`
  );
}

async function getDueAlerts(userId: string): Promise<DueAlert[]> {
  const today = startOfDay(new Date());
  const limitDate = addDays(today, HORIZON_DUE_DAYS);

  const rows = await withUserFinancialPrisma(userId, (client, familyId) => client.forecastItem.findMany({
    where: { ...(familyId ? {} : { userId }), dueDate: { not: null, lte: limitDate } },
    orderBy: { dueDate: 'asc' }, take: 40,
  }));

  return rows
    .filter((row: any) => row.dueDate)
    .map((row: any) => {
      const dueDate = new Date(row.dueDate);
      const daysDiff = differenceInCalendarDays(dueDate, today);
      return {
        description: row.description,
        category: row.category,
        amount: Number(row.amount || 0),
        dueDate,
        daysDiff,
      };
    })
    .filter((item) => item.daysDiff <= HORIZON_DUE_DAYS);
}

async function getCardAlerts(userId: string): Promise<CardAlert[]> {
  const cards = await withUserFinancialPrisma(userId, (client, familyId) => client.creditCard.findMany({
    where: familyId ? {} : { userId },
  }));

  return cards
    .map((card: any) => {
      const limitValue = Number(card.limit || 0);
      const balance = Number(card.currentBalance || 0);
      const utilization = limitValue > 0 ? balance / limitValue : 0;
      return {
        name: card.name,
        limit: limitValue,
        currentBalance: balance,
        utilization,
        dueDay: card.dueDay,
      };
    })
    .filter((card) => card.limit > 0 && card.utilization >= CARD_LIMIT_THRESHOLD);
}

async function getMaintenanceAlerts(userId: string): Promise<MaintenanceAlert[]> {
  const today = startOfDay(new Date());
  const limitDate = addDays(today, HORIZON_MAINTENANCE_DAYS);

  const rows = await withUserFinancialPrisma(userId, (client, familyId) => client.scheduledMaintenance.findMany({
    where: { ...(familyId ? {} : { userId }), isCompleted: false, date: { gte: today, lte: limitDate } },
    include: { vehicle: { select: { name: true } } }, orderBy: { date: 'asc' }, take: 40,
  }));

  return rows.map((row: any) => {
    const date = new Date(row.date);
    return {
      title: row.title,
      date,
      vehicle: row.vehicle?.name || null,
      type: row.type,
      daysDiff: differenceInCalendarDays(date, today),
    };
  });
}

function buildMessage(params: {
  name?: string | null;
  dues: DueAlert[];
  cards: CardAlert[];
  maintenances: MaintenanceAlert[];
}) {
  const lines: string[] = [];
  const displayName = params.name || 'tudo bem';

  lines.push(`Olá, ${displayName}! Aqui é o Finanças Zen 🚀`);
  lines.push('Preparamos seus avisos automáticos de hoje:');

  if (params.dues.length) {
    lines.push('');
    lines.push('📅 Contas a vencer:');
    params.dues
      .slice(0, 6)
      .forEach((item) =>
        lines.push(
          `- ${format(item.dueDate, 'dd/MM')}: ${item.description} (${formatBRL(
            Math.abs(item.amount)
          )}) ${item.daysDiff < 0 ? `atraso ${Math.abs(item.daysDiff)}d` : `em ${item.daysDiff}d`}`
        )
      );
  }

  if (params.cards.length) {
    lines.push('');
    lines.push('💳 Limite de cartão:');
    params.cards
      .slice(0, 5)
      .forEach((card) =>
        lines.push(
          `- ${card.name}: ${formatBRL(card.currentBalance)} / ${formatBRL(
            card.limit
          )} (${Math.round(card.utilization * 100)}%)${card.dueDay ? ` • vencimento dia ${card.dueDay}` : ''}`
        )
      );
  }

  if (params.maintenances.length) {
    lines.push('');
    lines.push('🚗 Manutenções agendadas:');
    params.maintenances
      .slice(0, 5)
      .forEach((m) =>
        lines.push(
          `- ${format(m.date, 'dd/MM')}: ${m.title}${
            m.vehicle ? ` (${m.vehicle})` : ''
          } ${m.daysDiff <= 0 ? 'hoje' : `em ${m.daysDiff}d`}`
        )
      );
  }

  if (!params.dues.length && !params.cards.length && !params.maintenances.length) {
    lines.push('');
    lines.push('Nenhum aviso pendente nas próximas semanas. ✨');
  }

  lines.push('');
  lines.push('Para parar de receber, desative em Configurações > WhatsApp.');

  return lines.join('\n');
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const subscribers = await getSubscribers();
    const summary = {
      totalSubscribers: subscribers.length,
      sent: 0,
      preview: 0,
      errors: 0,
    };

    for (const subscriber of subscribers) {
      let alerts: [DueAlert[], CardAlert[], MaintenanceAlert[]];
      try {
        alerts = await Promise.all([
          getDueAlerts(subscriber.userId),
          getCardAlerts(subscriber.userId),
          getMaintenanceAlerts(subscriber.userId),
        ]);
      } catch (error) {
        summary.errors++;
        console.error(`Consultas de avisos indisponíveis para ${subscriber.userId}`, error);
        continue;
      }
      const [dues, cards, maintenances] = alerts;

      const message = buildMessage({
        name: subscriber.name,
        dues,
        cards,
        maintenances,
      });

      const result = await sendWhatsAppText(subscriber.phone, message);

      if (result.ok) {
        summary.sent += 1;
        if ('preview' in result && result.preview) {
          summary.preview += 1;
        } else {
          await markWhatsappNotified(subscriber.userId);
        }
      } else {
        summary.errors += 1;
        console.error(
          `Falha ao notificar usuário ${subscriber.userId}:`,
          'error' in result ? result.error : 'Erro desconhecido'
        );
      }
    }

    return NextResponse.json({ success: true, summary });
  } catch (error) {
    console.error('Erro ao enviar avisos de WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro interno ao enviar avisos' },
      { status: 500 }
    );
  }
}
// @ts-nocheck
