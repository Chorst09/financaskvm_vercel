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

    console.log('🔄 Sincronizando com Google Calendar...');
    console.log('   IDs recebidos:', forecastIds);

    // Buscar previsões com data
    const forecasts = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        id: { in: forecastIds },
      }
    });

    console.log('   Previsões encontradas:', forecasts.length);

    if (forecasts.length === 0) {
      return NextResponse.json({ 
        error: 'Nenhuma previsão encontrada para sincronizar' 
      }, { status: 404 });
    }

    // Buscar token de acesso do Google
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: 'google'
      }
    });

    console.log('   Conta Google encontrada:', !!account);
    console.log('   Token de acesso:', !!account?.access_token);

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

    // Verificar se o token expirou e renovar se necessário
    if (account.expires_at) {
      const now = Math.floor(Date.now() / 1000);
      if (account.expires_at < now) {
        console.log('   Token expirado, renovando...');
        try {
          const { credentials } = await oauth2Client.refreshAccessToken();
          oauth2Client.setCredentials(credentials);
          
          // Atualizar token no banco
          if (credentials.access_token) {
            await prisma.account.update({
              where: { id: account.id },
              data: {
                access_token: credentials.access_token,
                expires_at: credentials.expiry_date ? Math.floor(credentials.expiry_date / 1000) : null,
              }
            });
            console.log('   Token renovado com sucesso');
          }
        } catch (refreshError: any) {
          console.error('   Erro ao renovar token:', refreshError);
          return NextResponse.json({ 
            error: 'Token expirado. Por favor, reconecte sua conta Google.',
            details: refreshError.message
          }, { status: 401 });
        }
      }
    }

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const syncedEvents = [];
    const errors = [];

    for (const forecast of forecasts) {
      try {
        const eventDate = forecast.date;
        
        console.log(`   Criando evento: ${forecast.description} em ${eventDate}`);
        
        const event = {
          summary: `💰 ${forecast.description}`,
          description: `Vencimento de ${forecast.type === 'income' ? 'receita' : 'despesa'}\nValor: R$ ${Math.abs(forecast.amount).toFixed(2)}\nCategoria: ${forecast.category}`,
          start: {
            date: new Date(eventDate).toISOString().split('T')[0],
          },
          end: {
            date: new Date(eventDate).toISOString().split('T')[0],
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

        console.log(`   ✅ Evento criado: ${response.data.id}`);

        syncedEvents.push({
          forecastId: forecast.id,
          eventId: response.data.id,
          description: forecast.description,
        });
      } catch (error: any) {
        console.error(`   ❌ Erro ao criar evento para previsão ${forecast.id}:`, error.message);
        console.error('   Detalhes:', error.response?.data || error);
        errors.push({
          forecastId: forecast.id,
          error: error.message,
          details: error.response?.data?.error?.message || error.message,
        });
      }
    }

    console.log(`   Resultado: ${syncedEvents.length}/${forecasts.length} eventos criados`);
    if (errors.length > 0) {
      console.log(`   Erros:`, errors);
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
