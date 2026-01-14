import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { google } from 'googleapis';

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

    // Buscar previsões com data de vencimento
    const forecasts = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        id: { in: forecastIds },
        dueDate: { not: null }
      }
    });

    if (forecasts.length === 0) {
      return NextResponse.json({ 
        error: 'Nenhuma previsão com data de vencimento encontrada' 
      }, { status: 404 });
    }

    // Buscar token de acesso do Google
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: 'google'
      }
    });

    if (!account?.access_token) {
      return NextResponse.json({ 
        error: 'Você precisa estar conectado com o Google para sincronizar com o Calendar' 
      }, { status: 401 });
    }

    // Configurar cliente OAuth2
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: account.access_token,
      refresh_token: account.refresh_token,
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const syncedEvents = [];
    const errors = [];

    for (const forecast of forecasts) {
      try {
        const event = {
          summary: `💰 ${forecast.description}`,
          description: `Vencimento de ${forecast.type === 'income' ? 'receita' : 'despesa'}\nValor: R$ ${Math.abs(forecast.amount).toFixed(2)}\nCategoria: ${forecast.category}`,
          start: {
            date: new Date(forecast.dueDate!).toISOString().split('T')[0],
          },
          end: {
            date: new Date(forecast.dueDate!).toISOString().split('T')[0],
          },
          reminders: {
            useDefault: false,
            overrides: [
              { method: 'email', minutes: 24 * 60 }, // 1 dia antes
              { method: 'popup', minutes: 60 }, // 1 hora antes
            ],
          },
          colorId: forecast.type === 'income' ? '10' : '11', // Verde para receita, vermelho para despesa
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
        errors.push({
          forecastId: forecast.id,
          error: error.message,
        });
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
    console.error('Erro ao sincronizar com Google Calendar:', error);
    return NextResponse.json({ 
      error: 'Erro ao sincronizar com Google Calendar',
      details: error.message 
    }, { status: 500 });
  }
}
