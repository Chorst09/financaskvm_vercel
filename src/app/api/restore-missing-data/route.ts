import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { data } = await request.json();
    
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    console.log('🔄 Iniciando restauração de dados perdidos...');
    console.log('👤 Usuário da sessão:', session.user.id, session.user.email);

    // Verificar se o usuário existe no banco
    let user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      console.log('⚠️ Usuário não encontrado no banco, criando...');
      // Criar usuário se não existir
      user = await prisma.user.create({
        data: {
          id: session.user.id,
          email: session.user.email || 'chorstconsult@gmail.com',
          name: session.user.name || 'Carlos Horst'
        }
      });
      console.log('✅ Usuário criado:', user);
    }

    let restoredCount = 0;
    const results = {
      bankAccounts: 0,
      creditCards: 0,
      forecastItems: 0,
      errors: [] as string[]
    };

    // Verificar dados atuais no banco
    const currentBankAccounts = await prisma.bankAccount.count({
      where: { userId: session.user.id }
    });
    const currentCreditCards = await prisma.creditCard.count({
      where: { userId: session.user.id }
    });
    const currentForecastItems = await prisma.forecastItem.count({
      where: { userId: session.user.id }
    });

    console.log(`📊 Dados atuais no banco:
    - Contas Bancárias: ${currentBankAccounts}
    - Cartões de Crédito: ${currentCreditCards}
    - Previsões: ${currentForecastItems}`);

    // Extrair dados do localStorage
    const extractedData: any = {};
    Object.keys(data).forEach(key => {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        // Normalizar chaves antigas para o formato padrão
        let normalizedKey = key;
        if (key.startsWith('financasEmMaos')) {
          normalizedKey = key.replace('financasEmMaos', 'financasZen');
        } else if (!key.startsWith('financasZen')) {
          normalizedKey = `financasZen${key.charAt(0).toUpperCase() + key.slice(1)}`;
        }
        
        extractedData[normalizedKey] = data[key];
      }
    });

    console.log('📦 Dados encontrados no localStorage:', Object.keys(extractedData));

    // Restaurar contas bancárias
    if (extractedData.financasZenBankAccounts && Array.isArray(extractedData.financasZenBankAccounts)) {
      console.log(`🏦 Restaurando ${extractedData.financasZenBankAccounts.length} contas bancárias...`);
      
      for (const account of extractedData.financasZenBankAccounts) {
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
                name: account.name,
                accountNumber: account.accountNumber || account.number || 'CONTA-RESTAURADA',
                agency: account.agency,
                balance: parseFloat(account.balance) || 0,
                accountLimit: account.accountLimit ? parseFloat(account.accountLimit) : null,
                accountType: account.accountType || account.type || 'corrente',
                logoKey: account.logoKey,
                photoUrl: account.photoUrl
              }
            });
            results.bankAccounts++;
            restoredCount++;
            console.log(`✅ Conta restaurada: ${account.name}`);
          } else {
            console.log(`ℹ️ Conta já existe: ${account.name}`);
          }
        } catch (error: any) {
          console.error('❌ Erro ao restaurar conta bancária:', error);
          results.errors.push(`Conta ${account.name}: ${error.message}`);
        }
      }
    }

    // Restaurar cartões de crédito
    if (extractedData.financasZenCreditCards && Array.isArray(extractedData.financasZenCreditCards)) {
      console.log(`💳 Restaurando ${extractedData.financasZenCreditCards.length} cartões de crédito...`);
      
      for (const card of extractedData.financasZenCreditCards) {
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
                cardNumber: card.cardNumber || card.number || card.name || 'XXXX',
                limit: parseFloat(card.limit || card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay || card.dueDateDay) || 10,
                closingDay: parseInt(card.closingDay || card.dueDateDay) || 5,
                logoKey: card.logoKey,
                photoUrl: card.photoUrl
              }
            });
            results.creditCards++;
            restoredCount++;
            console.log(`✅ Cartão restaurado: ${card.name || card.bankName}`);
          } else {
            console.log(`ℹ️ Cartão já existe: ${card.name || card.bankName}`);
          }
        } catch (error: any) {
          console.error('❌ Erro ao restaurar cartão de crédito:', error);
          results.errors.push(`Cartão ${card.name}: ${error.message}`);
        }
      }
    }

    // Restaurar previsões (com verificação extra de usuário)
    if (extractedData.financasZenForecastItems && Array.isArray(extractedData.financasZenForecastItems)) {
      console.log(`🔮 Restaurando ${extractedData.financasZenForecastItems.length} previsões...`);
      
      for (const forecast of extractedData.financasZenForecastItems) {
        try {
          // Verificar novamente se o usuário existe antes de cada inserção
          const userExists = await prisma.user.findUnique({
            where: { id: session.user.id }
          });

          if (!userExists) {
            console.log('❌ Usuário não existe para previsão:', forecast.description);
            results.errors.push(`Previsão ${forecast.description}: Usuário não encontrado`);
            continue;
          }

          const existing = await prisma.forecastItem.findFirst({
            where: { 
              userId: session.user.id,
              description: forecast.description,
              amount: parseFloat(forecast.amount),
              date: new Date(forecast.date)
            }
          });

          if (!existing) {
            await prisma.forecastItem.create({
              data: {
                userId: session.user.id,
                description: forecast.description,
                amount: parseFloat(forecast.amount),
                type: forecast.type,
                category: forecast.category,
                date: new Date(forecast.date),
                creditCardId: null, // Será vinculado depois se necessário
                explicitBankName: forecast.explicitBankName,
                bankAccountId: null, // Será vinculado depois se necessário
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId,
                currentInstallment: forecast.currentInstallment ? parseInt(forecast.currentInstallment) : null,
                totalInstallments: forecast.totalInstallments ? parseInt(forecast.totalInstallments) : null
              }
            });
            results.forecastItems++;
            restoredCount++;
            console.log(`✅ Previsão restaurada: ${forecast.description}`);
          } else {
            console.log(`ℹ️ Previsão já existe: ${forecast.description}`);
          }
        } catch (error: any) {
          console.error('❌ Erro ao restaurar previsão:', error);
          results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
        }
      }
    }

    console.log(`🎉 Restauração concluída: ${restoredCount} itens restaurados`);

    return NextResponse.json({
      success: true,
      restoredCount,
      results,
      message: `Restauração concluída! ${restoredCount} itens restaurados com sucesso.`,
      currentData: {
        bankAccounts: currentBankAccounts + results.bankAccounts,
        creditCards: currentCreditCards + results.creditCards,
        forecastItems: currentForecastItems + results.forecastItems
      },
      userInfo: {
        userId: session.user.id,
        email: session.user.email,
        userExisted: !!user
      }
    });

  } catch (error: any) {
    console.error('❌ Erro na restauração:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    }, { status: 500 });
  }
}