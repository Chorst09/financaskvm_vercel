import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { google } from 'googleapis';

import { authOptions } from '@/lib/auth-unified';
import { queryD1All, queryD1One } from '@/lib/d1-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { forecastIds } = await request.json();

    if (!forecastIds || !Array.isArray(forecastIds)) {
      return NextResponse.json({ error: 'IDs de previsões inválidos' }, { status: 400 });
    }

    const placeholders = forecastIds.map(() => '?').join(', ');
    const forecasts = await queryD1All(
      `SELECT id, description, amount, type, category, dueDate
       FROM forecast_items
       WHERE userId = ?
         AND dueDate IS NOT NULL
         AND id IN (${placeholders})`,
      [session.user.id, ...forecastIds]
    );

    if (forecasts.length === 0) {
      return NextResponse.json({ error: 'Nenhuma previsão com data de vencimento encontrada' }, { status: 404 });
    }

    const account = await queryD1One(
      `SELECT access_token, refresh_token
       FROM accounts
       WHERE userId = ?
         AND provider = 'google'
       ORDER BY expires_at DESC
       LIMIT 1`,
      [session.user.id]
    );

    if (!account?.access_token) {
      return NextResponse.json(
        { error: 'Você precisa estar conectado com o Google para sincronizar com o Calendar' },
        { status: 401 }
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: account.access_token,
      refresh_token: account.refresh_token,
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const syncedEvents: any[] = [];
    const errors: any[] = [];

    for (const forecast of forecasts) {
      try {
        const dueDate = new Date(forecast.dueDate);
        const yyyyMmDd = dueDate.toISOString().split('T')[0];

        const event = {
          summary: `💰 ${forecast.description}`,
          description: `Vencimento de ${forecast.type === 'income' ? 'receita' : 'despesa'}\nValor: R$ ${Math.abs(Number(forecast.amount || 0)).toFixed(2)}\nCategoria: ${forecast.category}`,
          start: { date: yyyyMmDd },
          end: { date: yyyyMmDd },
          reminders: {
            useDefault: false,
            overrides: [
              { method: 'email', minutes: 24 * 60 },
              { method: 'popup', minutes: 60 },
            ],
          },
          colorId: forecast.type === 'income' ? '10' : '11',
        };

        const response = await calendar.events.insert({
          calendarId: 'primary',
          requestBody: event,
        });

        syncedEvents.push({
          forecastId: forecast.id,
          eventId: response.data.id,
          description: forecast.description,
        });
      } catch (error: any) {
        console.error(`Erro ao criar evento para previsão ${forecast.id}:`, error);
        errors.push({ forecastId: forecast.id, error: error?.message || 'Erro desconhecido' });
      }
    }

    return NextResponse.json({
      success: true,
      synced: syncedEvents.length,
      total: forecasts.length,
      events: syncedEvents,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Erro ao sincronizar com Google Calendar (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao sincronizar com Google Calendar', details: error?.message || 'Erro interno' },
      { status: 500 }
    );
  }
}
