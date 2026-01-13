import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    console.log('🔄 [RESTORE-BACKUP] Iniciando restauração para usuário:', session.user?.email);

    const { backupData } = await request.json();
    
    if (!backupData) {
      return NextResponse.json({ error: 'Dados de backup não fornecidos' }, { status: 400 });
    }

    const results = {
      transactions: 0,
      bankAccounts: 0,
      creditCards: 0,
      forecastItems: 0,
      vehicles: 0,
      categories: 0,
      errors: []
    };

    // 1. RESTAURAR CONTAS BANCÁRIAS
    console.log('🏦 Restaurando contas bancárias...');
    if (backupData.bankAccounts && Array.isArray(backupData.bankAccounts)) {
      for (const [index, account] of backupData.bankAccounts.entries()) {
        try {
          const accountData = {
            name: account.bankName || account.name || 'Conta sem nome',
            accountNumber: account.accountNumber || `backup-${index + 1}`, // Número único por índice
            agency: account.agency || '0000', // Campo opcional
            balance: parseFloat(account.balance) || 0,
            accountLimit: parseFloat(account.overdraftLimit) || 0, // overdraftLimit -> accountLimit
            accountType: account.accountType === 'checking' ? 'corrente' : (account.accountType || 'corrente'),
            userId: userId
          };

          // Verificar se já existe uma conta com esse accountNumber para este usuário
          const existingAccount = await prisma.bankAccount.findFirst({
            where: {
              userId: userId,
              accountNumber: accountData.accountNumber
            }
          });

          if (existingAccount && existingAccount.id !== account.id) {
            // Se já existe, usar um número diferente
            accountData.accountNumber = `backup-${Date.now()}-${index}`;
          }

          await prisma.bankAccount.upsert({
            where: { 
              id: account.id || `backup-account-${Date.now()}-${Math.random()}`
            },
            update: accountData,
            create: {
              ...accountData,
              id: account.id || undefined
            }
          });
          results.bankAccounts++;
          console.log(`✅ Conta restaurada: ${accountData.name} (${accountData.accountNumber})`);
        } catch (error) {
          console.error('Erro ao restaurar conta bancária:', error);
          results.errors.push(`Conta bancária ${account.bankName || 'sem nome'}: ${error}`);
        }
      }
    }

    // 2. RESTAURAR CARTÕES DE CRÉDITO
    console.log('💳 Restaurando cartões de crédito...');
    if (backupData.creditCards && Array.isArray(backupData.creditCards)) {
      for (const card of backupData.creditCards) {
        try {
          const cardData = {
            name: card.bankName || card.name || 'Cartão sem nome',
            cardNumber: card.cardNumber || '**** **** **** 0000', // Campo obrigatório
            limit: parseFloat(card.creditLimit) || 0, // creditLimit -> limit
            currentBalance: 0, // Sempre começar com 0
            dueDay: parseInt(card.dueDateDay) || 1, // dueDateDay -> dueDay
            closingDay: parseInt(card.dueDateDay) - 5 || 25, // Estimar closing day
            userId: userId
          };

          await prisma.creditCard.upsert({
            where: { 
              id: card.id || `backup-card-${Date.now()}-${Math.random()}`
            },
            update: cardData,
            create: {
              ...cardData,
              id: card.id || undefined
            }
          });
          results.creditCards++;
          console.log(`✅ Cartão restaurado: ${cardData.name}`);
        } catch (error) {
          console.error('Erro ao restaurar cartão:', error);
          results.errors.push(`Cartão ${card.bankName || 'sem nome'}: ${error}`);
        }
      }
    }

    // 3. RESTAURAR CATEGORIAS CUSTOMIZADAS
    console.log('🏷️ Restaurando categorias...');
    if (backupData.customCategories && Array.isArray(backupData.customCategories)) {
      for (const category of backupData.customCategories) {
        try {
          await prisma.category.upsert({
            where: { 
              id: category.id || `backup-${Date.now()}-${Math.random()}`
            },
            update: {
              name: category.name,
              type: category.type,
              color: '#3b82f6',
              userId: userId
            },
            create: {
              id: category.id || undefined,
              name: category.name,
              type: category.type,
              color: '#3b82f6',
              userId: userId
            }
          });
          results.categories++;
        } catch (error) {
          console.error('Erro ao restaurar categoria:', error);
          results.errors.push(`Categoria ${category.name}: ${error}`);
        }
      }
    }

    // 4. RESTAURAR VEÍCULOS
    console.log('🚗 Restaurando veículos...');
    if (backupData.vehicles && Array.isArray(backupData.vehicles)) {
      for (const vehicle of backupData.vehicles) {
        try {
          const vehicleData = {
            name: vehicle.name || 'Veículo sem nome',
            brand: vehicle.brand || 'Marca não informada',
            model: vehicle.model || 'Modelo não informado',
            year: parseInt(vehicle.year) || new Date().getFullYear(),
            licensePlate: vehicle.plate || vehicle.licensePlate || 'Sem placa',
            color: vehicle.color || 'Cor não informada',
            userId: userId
          };

          await prisma.vehicle.upsert({
            where: { 
              id: vehicle.id || `backup-vehicle-${Date.now()}-${Math.random()}`
            },
            update: vehicleData,
            create: {
              ...vehicleData,
              id: vehicle.id || undefined
            }
          });
          results.vehicles++;
          console.log(`✅ Veículo restaurado: ${vehicleData.name} (${vehicleData.brand} ${vehicleData.model})`);
        } catch (error) {
          console.error('Erro ao restaurar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name || 'sem nome'}: ${error}`);
        }
      }
    }

    // 5. RESTAURAR TRANSAÇÕES (após contas bancárias)
    console.log('💰 Restaurando transações...');
    if (backupData.transactions && Array.isArray(backupData.transactions)) {
      for (const transaction of backupData.transactions) {
        try {
          // Buscar categoria por nome se não tiver ID
          let categoryId = null;
          if (transaction.category) {
            const category = await prisma.category.findFirst({
              where: {
                name: transaction.category,
                userId: userId
              }
            });
            categoryId = category?.id;
          }

          // Verificar se a conta bancária existe
          let bankAccountId = null;
          if (transaction.bankAccountId) {
            const bankAccount = await prisma.bankAccount.findFirst({
              where: {
                id: transaction.bankAccountId,
                userId: userId
              }
            });
            bankAccountId = bankAccount?.id;
          }

          const transactionData = {
            description: transaction.description,
            amount: parseFloat(transaction.amount),
            type: transaction.type,
            date: new Date(transaction.date),
            status: transaction.status === 'paid' ? 'completed' : 'pending',
            categoryId: categoryId,
            bankAccountId: bankAccountId, // Pode ser null se conta não existir
            userId: userId
          };

          await prisma.transaction.upsert({
            where: { 
              id: transaction.id || `backup-transaction-${Date.now()}-${Math.random()}`
            },
            update: transactionData,
            create: {
              ...transactionData,
              id: transaction.id || undefined
            }
          });
          results.transactions++;
          console.log(`✅ Transação restaurada: ${transactionData.description}`);
        } catch (error) {
          console.error('Erro ao restaurar transação:', error);
          results.errors.push(`Transação ${transaction.description}: ${error}`);
        }
      }
    }

    console.log('✅ [RESTORE-BACKUP] Restauração concluída:', results);

    // 6. CRIAR PREVISÕES BASEADAS NAS TRANSAÇÕES (se não houver previsões no backup)
    if ((!backupData.forecastItems || backupData.forecastItems.length === 0) && results.transactions > 0) {
      console.log('📊 Criando previsões baseadas nas transações...');
      
      try {
        // Buscar transações recém-criadas
        const userTransactions = await prisma.transaction.findMany({
          where: { userId: userId },
          include: { category: true }
        });

        // Criar previsões para os próximos 12 meses
        const currentDate = new Date();
        const forecastsToCreate = [];

        for (let monthOffset = 0; monthOffset < 12; monthOffset++) {
          const forecastDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + monthOffset, 1);
          const month = forecastDate.getMonth() + 1;
          const year = forecastDate.getFullYear();

          // Criar previsões baseadas nas transações existentes
          for (const transaction of userTransactions) {
            // Apenas transações recorrentes (salário, contas fixas, etc.)
            const isRecurring = transaction.description.toLowerCase().includes('salario') ||
                              transaction.description.toLowerCase().includes('ajuda') ||
                              transaction.description.toLowerCase().includes('luz') ||
                              transaction.description.toLowerCase().includes('agua') ||
                              transaction.description.toLowerCase().includes('plano');

            if (isRecurring) {
              forecastsToCreate.push({
                description: transaction.description,
                amount: transaction.amount,
                type: transaction.type,
                month: month,
                year: year,
                categoryId: transaction.categoryId,
                userId: userId
              });
            }
          }
        }

        // Inserir previsões em lote
        if (forecastsToCreate.length > 0) {
          await prisma.forecastItem.createMany({
            data: forecastsToCreate,
            skipDuplicates: true
          });
          
          results.forecastItems = forecastsToCreate.length;
          console.log(`✅ ${forecastsToCreate.length} previsões criadas automaticamente`);
        }
      } catch (error) {
        console.error('Erro ao criar previsões:', error);
        results.errors.push(`Criação de previsões: ${error}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Dados restaurados com sucesso do backup',
      results: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ [RESTORE-BACKUP] Erro:', error);
    return NextResponse.json({
      error: 'Erro interno durante restauração',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}