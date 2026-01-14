import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    console.log('📤 [UPLOAD-AND-RESTORE] Iniciando...');
    
    const session = await getServerSession(authOptions);
    
    console.log('🔍 [UPLOAD-AND-RESTORE] Sessão:', {
      exists: !!session,
      user: session?.user ? {
        email: session.user.email,
        hasId: !!(session.user as any).id
      } : null
    });
    
    if (!session || !session.user) {
      console.log('❌ [UPLOAD-AND-RESTORE] Sessão inválida ou usuário não encontrado');
      return NextResponse.json({ 
        error: 'Não autenticado. Por favor, faça login novamente.' 
      }, { status: 401 });
    }

    const userId = (session.user as any).id;
    
    if (!userId) {
      console.log('❌ [UPLOAD-AND-RESTORE] userId não encontrado na sessão');
      return NextResponse.json({ 
        error: 'Sessão inválida. Por favor, faça login novamente.' 
      }, { status: 401 });
    }
    
    console.log('📤 [UPLOAD-AND-RESTORE] Iniciando upload e restauração para:', session.user?.email, 'userId:', userId);

    // Receber o JSON do frontend
    const body = await request.json();
    const backupData = body.backupData;

    if (!backupData) {
      return NextResponse.json({ error: 'Dados do backup não fornecidos' }, { status: 400 });
    }

    console.log('📦 Backup recebido:', {
      transactions: backupData.transactions?.length || 0,
      bankAccounts: backupData.bankAccounts?.length || 0,
      creditCards: backupData.creditCards?.length || 0,
      forecastItems: backupData.forecastItems?.length || 0,
      vehicles: backupData.vehicles?.length || 0,
      vehicleExpenses: backupData.vehicleExpenses?.length || 0,
      categories: backupData.customCategories?.length || 0
    });

    const results = {
      transactions: 0,
      bankAccounts: 0,
      creditCards: 0,
      forecastItems: 0,
      vehicles: 0,
      categories: 0,
      vehicleExpenses: 0,
      errors: [] as string[]
    };

    // RESTAURAR DADOS EM TRANSAÇÃO ÚNICA
    await prisma.$transaction(async (tx) => {
      
      // 1. CONTAS BANCÁRIAS
      console.log('🏦 Restaurando contas bancárias...');
      if (backupData.bankAccounts && Array.isArray(backupData.bankAccounts)) {
        console.log(`📊 Total de contas no backup: ${backupData.bankAccounts.length}`);
        for (const [index, account] of backupData.bankAccounts.entries()) {
          try {
            console.log(`🔍 Processando conta ${index + 1}:`, {
              id: account.id,
              bankName: account.bankName,
              accountNumber: account.accountNumber
            });
            
            // Verificar se já existe
            const existing = await tx.bankAccount.findUnique({
              where: { id: account.id }
            });

            if (existing) {
              console.log(`⚠️ Conta ${account.bankName} já existe, pulando...`);
              continue;
            }

            const accountData = {
              id: account.id,
              name: account.bankName || `Conta ${index + 1}`,
              accountNumber: account.accountNumber || `${Date.now()}-${index}`,
              agency: account.agency || '0000',
              balance: parseFloat(account.balance) || 0,
              accountLimit: parseFloat(account.overdraftLimit) || 0,
              accountType: account.accountType === 'checking' ? 'corrente' : 'corrente',
              userId: userId
            };
            
            console.log(`💾 Criando conta com dados:`, accountData);

            await tx.bankAccount.create({
              data: accountData
            });
            results.bankAccounts++;
            console.log(`✅ Conta criada: ${account.bankName}`);
          } catch (error) {
            console.error('❌ Erro ao criar conta:', error);
            results.errors.push(`Conta ${account.bankName}: ${(error as Error).message}`);
          }
        }
        console.log(`✅ Total de contas criadas: ${results.bankAccounts}`);
      }

      // 2. CARTÕES DE CRÉDITO
      console.log('💳 Restaurando cartões de crédito...');
      if (backupData.creditCards && Array.isArray(backupData.creditCards)) {
        for (const [index, card] of backupData.creditCards.entries()) {
          try {
            const existing = await tx.creditCard.findUnique({
              where: { id: card.id }
            });

            if (existing) {
              console.log(`⚠️ Cartão ${card.bankName} já existe, pulando...`);
              continue;
            }

            await tx.creditCard.create({
              data: {
                id: card.id,
                name: card.bankName || `Cartão ${index + 1}`,
                cardNumber: card.cardNumber || `**** **** **** ${String(index).padStart(4, '0')}`,
                limit: parseFloat(card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDateDay) || 1,
                closingDay: Math.max(1, (parseInt(card.dueDateDay) || 1) - 5),
                logoKey: card.cardFlag || null,
                photoUrl: card.photoUrl || null,
                userId: userId
              }
            });
            results.creditCards++;
            console.log(`✅ Cartão criado: ${card.bankName}`);
          } catch (error) {
            console.error('Erro ao criar cartão:', error);
            results.errors.push(`Cartão ${card.bankName}: ${(error as Error).message}`);
          }
        }
      }

      // 3. CATEGORIAS
      console.log('🏷️ Restaurando categorias...');
      if (backupData.customCategories && Array.isArray(backupData.customCategories)) {
        for (const category of backupData.customCategories) {
          try {
            const existing = await tx.category.findUnique({
              where: { id: category.id }
            });

            if (existing) {
              console.log(`⚠️ Categoria ${category.name} já existe, pulando...`);
              continue;
            }

            await tx.category.create({
              data: {
                id: category.id,
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle',
                userId: userId
              }
            });
            results.categories++;
            console.log(`✅ Categoria criada: ${category.name}`);
          } catch (error) {
            console.error('Erro ao criar categoria:', error);
            results.errors.push(`Categoria ${category.name}: ${(error as Error).message}`);
          }
        }
      }

      // 4. VEÍCULOS
      console.log('🚗 Restaurando veículos...');
      if (backupData.vehicles && Array.isArray(backupData.vehicles)) {
        for (const vehicle of backupData.vehicles) {
          try {
            const existing = await tx.vehicle.findUnique({
              where: { id: vehicle.id }
            });

            if (existing) {
              console.log(`⚠️ Veículo ${vehicle.name} já existe, pulando...`);
              continue;
            }

            await tx.vehicle.create({
              data: {
                id: vehicle.id,
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: parseInt(vehicle.year) || new Date().getFullYear(),
                licensePlate: vehicle.licensePlate || vehicle.plate || 'SEM-PLACA',
                plate: vehicle.plate || vehicle.licensePlate,
                color: vehicle.color || null,
                purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
                photoUrl: vehicle.photoUrl || null,
                userId: userId
              }
            });
            results.vehicles++;
            console.log(`✅ Veículo criado: ${vehicle.name}`);
          } catch (error) {
            console.error('Erro ao criar veículo:', error);
            results.errors.push(`Veículo ${vehicle.name}: ${(error as Error).message}`);
          }
        }
      }

      // 5. TRANSAÇÕES
      console.log('💰 Restaurando transações...');
      if (backupData.transactions && Array.isArray(backupData.transactions)) {
        for (const transaction of backupData.transactions) {
          try {
            const existing = await tx.transaction.findUnique({
              where: { id: transaction.id }
            });

            if (existing) {
              continue;
            }

            await tx.transaction.create({
              data: {
                id: transaction.id,
                description: transaction.description,
                amount: parseFloat(transaction.amount),
                type: transaction.type,
                date: new Date(transaction.date),
                status: transaction.status === 'paid' ? 'completed' : 'pending',
                bankAccountId: transaction.bankAccountId,
                creditCardId: transaction.creditCardId,
                userId: userId
              }
            });
            results.transactions++;
          } catch (error) {
            console.error('Erro ao criar transação:', error);
            results.errors.push(`Transação ${transaction.description}: ${(error as Error).message}`);
          }
        }
        console.log(`✅ ${results.transactions} transações criadas`);
      }

      // 6. PREVISÕES
      console.log('📊 Restaurando previsões...');
      if (backupData.forecastItems && Array.isArray(backupData.forecastItems)) {
        for (const forecast of backupData.forecastItems) {
          try {
            const existing = await tx.forecastItem.findUnique({
              where: { id: forecast.id }
            });

            if (existing) {
              continue;
            }

            await tx.forecastItem.create({
              data: {
                id: forecast.id,
                description: forecast.description,
                amount: parseFloat(forecast.amount),
                type: forecast.type,
                category: forecast.category || 'Sem categoria',
                date: new Date(forecast.date),
                creditCardId: forecast.creditCardId,
                bankAccountId: forecast.bankAccountId,
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId,
                currentInstallment: forecast.currentInstallment,
                totalInstallments: forecast.totalInstallments,
                userId: userId
              }
            });
            results.forecastItems++;
          } catch (error) {
            console.error('Erro ao criar previsão:', error);
            results.errors.push(`Previsão ${forecast.description}: ${(error as Error).message}`);
          }
        }
        console.log(`✅ ${results.forecastItems} previsões criadas`);
      }

      // 7. DESPESAS DE VEÍCULOS
      console.log('⛽ Restaurando despesas de veículos...');
      if (backupData.vehicleExpenses && Array.isArray(backupData.vehicleExpenses)) {
        for (const expense of backupData.vehicleExpenses) {
          try {
            const existing = await tx.vehicleExpense.findUnique({
              where: { id: expense.id }
            });

            if (existing) {
              console.log(`⚠️ Despesa ${expense.description} já existe, pulando...`);
              continue;
            }

            // Verificar se o veículo existe
            const vehicleExists = await tx.vehicle.findUnique({
              where: { id: expense.vehicleId }
            });

            if (!vehicleExists) {
              console.log(`⚠️ Veículo ${expense.vehicleId} não encontrado para despesa ${expense.description}`);
              results.errors.push(`Despesa ${expense.description}: Veículo não encontrado`);
              continue;
            }

            await tx.vehicleExpense.create({
              data: {
                id: expense.id,
                description: expense.description,
                amount: parseFloat(expense.amount),
                type: expense.type,
                date: new Date(expense.date),
                odometer: expense.odometer ? parseInt(expense.odometer) : null,
                fuelType: expense.fuelType || null,
                quantity: expense.quantity ? parseFloat(expense.quantity) : null,
                pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null,
                vehicleId: expense.vehicleId,
                userId: userId
              }
            });
            results.vehicleExpenses = (results.vehicleExpenses || 0) + 1;
            console.log(`✅ Despesa criada: ${expense.description}`);
          } catch (error) {
            console.error('Erro ao criar despesa de veículo:', error);
            results.errors.push(`Despesa ${expense.description}: ${(error as Error).message}`);
          }
        }
        console.log(`✅ ${results.vehicleExpenses || 0} despesas de veículos criadas`);
      }
    });

    console.log('✅ [UPLOAD-AND-RESTORE] Restauração concluída:', results);

    return NextResponse.json({
      success: true,
      message: 'Dados restaurados com sucesso do arquivo JSON',
      results: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ [UPLOAD-AND-RESTORE] Erro:', error);
    return NextResponse.json({
      error: 'Erro interno durante restauração',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}