import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Iniciando correção de usuário e restauração...');
    
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    console.log('👤 Sessão encontrada:', {
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name
    });

    // PASSO 1: Garantir que o usuário existe
    let user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      console.log('⚠️ Usuário não encontrado, criando...');
      try {
        user = await prisma.user.create({
          data: {
            id: session.user.id,
            email: session.user.email || 'chorstconsult@gmail.com',
            name: session.user.name || 'Carlos Horst',
            emailVerified: new Date(),
            image: session.user.image || null
          }
        });
        console.log('✅ Usuário criado com sucesso:', user);
      } catch (createError: any) {
        console.error('❌ Erro ao criar usuário:', createError);
        return NextResponse.json({ 
          error: 'Erro ao criar usuário',
          details: createError.message 
        }, { status: 500 });
      }
    } else {
      console.log('✅ Usuário já existe no banco');
    }

    // PASSO 2: Verificar dados atuais
    const currentData = {
      bankAccounts: await prisma.bankAccount.count({ where: { userId: session.user.id } }),
      creditCards: await prisma.creditCard.count({ where: { userId: session.user.id } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId: session.user.id } }),
      transactions: await prisma.transaction.count({ where: { userId: session.user.id } })
    };

    console.log('📊 Dados atuais no banco:', currentData);

    // PASSO 3: Obter dados do localStorage
    const { data } = await request.json();
    
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Dados do localStorage não fornecidos' }, { status: 400 });
    }

    const results = {
      bankAccounts: 0,
      creditCards: 0,
      forecastItems: 0,
      errors: [] as string[]
    };

    // PASSO 4: Processar dados do localStorage
    const extractedData: any = {};
    Object.keys(data).forEach(key => {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        let normalizedKey = key;
        if (key.startsWith('financasEmMaos')) {
          normalizedKey = key.replace('financasEmMaos', 'financasZen');
        } else if (!key.startsWith('financasZen')) {
          normalizedKey = `financasZen${key.charAt(0).toUpperCase() + key.slice(1)}`;
        }
        extractedData[normalizedKey] = data[key];
      }
    });

    console.log('📦 Dados extraídos:', Object.keys(extractedData));

    // PASSO 5: Restaurar contas bancárias (máximo 5 para teste)
    if (extractedData.financasZenBankAccounts && Array.isArray(extractedData.financasZenBankAccounts)) {
      const accounts = extractedData.financasZenBankAccounts.slice(0, 5); // Limitar para teste
      console.log(`🏦 Processando ${accounts.length} contas bancárias...`);
      
      for (const account of accounts) {
        try {
          const existing = await prisma.bankAccount.findFirst({
            where: { 
              userId: session.user.id,
              name: account.name
            }
          });

          if (!existing) {
            await prisma.bankAccount.create({
              data: {
                userId: session.user.id,
                name: account.name || 'Conta Restaurada',
                accountNumber: account.accountNumber || account.number || 'XXXX',
                agency: account.agency || '0000',
                balance: parseFloat(account.balance) || 0,
                accountLimit: account.accountLimit ? parseFloat(account.accountLimit) : null,
                accountType: account.accountType || account.type || 'corrente',
                logoKey: account.logoKey || null,
                photoUrl: account.photoUrl || null
              }
            });
            results.bankAccounts++;
            console.log(`✅ Conta criada: ${account.name}`);
          }
        } catch (error: any) {
          console.error('❌ Erro na conta:', error.message);
          results.errors.push(`Conta ${account.name}: ${error.message}`);
        }
      }
    }

    // PASSO 6: Restaurar cartões (máximo 5 para teste)
    if (extractedData.financasZenCreditCards && Array.isArray(extractedData.financasZenCreditCards)) {
      const cards = extractedData.financasZenCreditCards.slice(0, 5);
      console.log(`💳 Processando ${cards.length} cartões...`);
      
      for (const card of cards) {
        try {
          const existing = await prisma.creditCard.findFirst({
            where: { 
              userId: session.user.id,
              name: card.name || card.bankName
            }
          });

          if (!existing) {
            await prisma.creditCard.create({
              data: {
                userId: session.user.id,
                name: card.name || card.bankName || 'Cartão Restaurado',
                cardNumber: card.cardNumber || card.number || 'XXXX',
                limit: parseFloat(card.limit || card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay || card.dueDateDay) || 10,
                closingDay: parseInt(card.closingDay || card.dueDateDay) || 5,
                logoKey: card.logoKey || null,
                photoUrl: card.photoUrl || null
              }
            });
            results.creditCards++;
            console.log(`✅ Cartão criado: ${card.name || card.bankName}`);
          }
        } catch (error: any) {
          console.error('❌ Erro no cartão:', error.message);
          results.errors.push(`Cartão ${card.name}: ${error.message}`);
        }
      }
    }

    // PASSO 7: Restaurar previsões (máximo 10 para teste)
    if (extractedData.financasZenForecastItems && Array.isArray(extractedData.financasZenForecastItems)) {
      const forecasts = extractedData.financasZenForecastItems.slice(0, 10);
      console.log(`🔮 Processando ${forecasts.length} previsões...`);
      
      for (const forecast of forecasts) {
        try {
          const existing = await prisma.forecastItem.findFirst({
            where: { 
              userId: session.user.id,
              description: forecast.description
            }
          });

          if (!existing) {
            await prisma.forecastItem.create({
              data: {
                userId: session.user.id,
                description: forecast.description || 'Previsão Restaurada',
                amount: parseFloat(forecast.amount) || 0,
                type: forecast.type || 'expense',
                category: forecast.category || 'Outros',
                date: new Date(forecast.date) || new Date(),
                creditCardId: null,
                explicitBankName: forecast.explicitBankName || null,
                bankAccountId: null,
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId || null,
                currentInstallment: forecast.currentInstallment ? parseInt(forecast.currentInstallment) : null,
                totalInstallments: forecast.totalInstallments ? parseInt(forecast.totalInstallments) : null
              }
            });
            results.forecastItems++;
            console.log(`✅ Previsão criada: ${forecast.description}`);
          }
        } catch (error: any) {
          console.error('❌ Erro na previsão:', error.message);
          results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
        }
      }
    }

    const totalRestored = results.bankAccounts + results.creditCards + results.forecastItems;
    console.log(`🎉 Restauração concluída: ${totalRestored} itens`);

    return NextResponse.json({
      success: true,
      userCreated: !user,
      totalRestored,
      results,
      currentData: {
        bankAccounts: currentData.bankAccounts + results.bankAccounts,
        creditCards: currentData.creditCards + results.creditCards,
        forecastItems: currentData.forecastItems + results.forecastItems
      },
      message: `Usuário verificado e ${totalRestored} itens restaurados com sucesso!`
    });

  } catch (error: any) {
    console.error('❌ Erro geral:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}