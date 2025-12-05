import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    
    console.log('🔍 Session user ID:', userId);
    
    // Verificar se o usuário existe no banco
    const userExists = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true }
    });
    
    console.log('👤 Usuário encontrado:', userExists);
    
    if (!userExists) {
      console.error('❌ Usuário não existe no banco:', userId);
      return NextResponse.json(
        { error: 'Usuário não encontrado. Por favor, faça logout e login novamente para atualizar sua sessão.' },
        { status: 400 }
      );
    }
    
    const data = await request.json();

    // Validar estrutura do backup
    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Dados inválidos' },
        { status: 400 }
      );
    }

    // Log para debug - mostrar estrutura recebida
    console.log('Estrutura do backup recebido:', {
      categories: data.categories?.length || 0,
      bankAccounts: data.bankAccounts?.length || 0,
      creditCards: data.creditCards?.length || 0,
      transactions: data.transactions?.length || 0,
      forecastItems: data.forecastItems?.length || 0,
      financialGoals: data.financialGoals?.length || 0,
      investments: data.investments?.length || 0,
      vehicles: data.vehicles?.length || 0,
      vehicleExpenses: data.vehicleExpenses?.length || 0,
      renovations: data.renovations?.length || 0,
      travels: data.travels?.length || 0,
    });

    const results = {
      categories: 0,
      bankAccounts: 0,
      creditCards: 0,
      transactions: 0,
      forecastItems: 0,
      financialGoals: 0,
      investments: 0,
      vehicles: 0,
      vehicleExpenses: 0,
      renovations: 0,
      travels: 0,
      errors: [] as string[],
    };

    // Importar em uma transação com timeout maior (60 segundos)
    await prisma.$transaction(async (tx) => {
      console.log('Iniciando importação...');
      
      // Importar categorias (se existirem) - suportar tanto 'categories' quanto 'customCategories'
      const categories = data.categories || data.customCategories || [];
      if (categories && Array.isArray(categories) && categories.length > 0) {
        console.log(`Importando ${categories.length} categorias...`);
        for (const cat of categories) {
          try {
            await tx.category.upsert({
              where: { 
                userId_name: { 
                  userId, 
                  name: cat.name 
                } 
              },
              create: {
                userId,
                name: cat.name,
                type: cat.type,
                color: cat.color || '#3b82f6',
              },
              update: {
                type: cat.type,
                color: cat.color || '#3b82f6',
              },
            });
            results.categories++;
          } catch (err) {
            const errorMsg = `Erro ao importar categoria ${cat.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar contas bancárias
      if (data.bankAccounts && Array.isArray(data.bankAccounts)) {
        console.log(`Importando ${data.bankAccounts.length} contas bancárias...`);
        for (const account of data.bankAccounts) {
          try {
            // Suportar tanto 'name' quanto 'bankName'
            const accountName = account.name || account.bankName;
            
            // Validar campos obrigatórios
            if (!accountName || typeof accountName !== 'string') {
              results.errors.push(`Erro ao importar conta undefined: Argument 'name' is missing`);
              continue;
            }
            
            // Gerar número de conta único
            const accountNumber = account.accountNumber || account.id || `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Mapear accountType
            let accountType = account.accountType || 'corrente';
            if (accountType === 'checking') accountType = 'corrente';
            if (accountType === 'savings') accountType = 'poupança';
            if (accountType === 'investment') accountType = 'investimento';
            
            await tx.bankAccount.create({
              data: {
                userId,
                name: accountName,
                accountNumber,
                balance: parseFloat(account.balance) || 0,
                accountType,
                logoKey: account.logoKey || null,
                photoUrl: account.photoUrl || null,
              },
            });
            results.bankAccounts++;
          } catch (err) {
            const errorMsg = `Erro ao importar conta ${account.name || account.bankName || 'undefined'}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar cartões de crédito
      if (data.creditCards && Array.isArray(data.creditCards)) {
        console.log(`Importando ${data.creditCards.length} cartões de crédito...`);
        for (const card of data.creditCards) {
          try {
            // Suportar tanto 'name' quanto 'bankName'
            const cardName = card.name || card.bankName;
            
            // Validar campos obrigatórios
            if (!cardName || typeof cardName !== 'string') {
              results.errors.push(`Erro ao importar cartão undefined: Argument 'name' is missing`);
              continue;
            }
            
            // Gerar número de cartão único - suportar cardFlag também
            const cardNumber = card.cardNumber || card.cardFlag || card.id || `****-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
            
            // Suportar tanto dueDay quanto dueDateDay
            const dueDay = parseInt(card.dueDay || card.dueDateDay) || 10;
            const closingDay = parseInt(card.closingDay) || (dueDay - 5 > 0 ? dueDay - 5 : 1);
            
            // Suportar tanto limit quanto creditLimit
            const limit = parseFloat(card.limit || card.creditLimit) || 0;
            
            await tx.creditCard.create({
              data: {
                userId,
                name: cardName,
                cardNumber,
                limit,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay,
                closingDay,
                logoKey: card.logoKey || null,
                photoUrl: card.photoUrl || null,
              },
            });
            results.creditCards++;
          } catch (err) {
            const errorMsg = `Erro ao importar cartão ${card.name || card.bankName || 'undefined'}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar transações (individualmente para melhor controle de erros)
      if (data.transactions && Array.isArray(data.transactions)) {
        console.log(`Importando ${data.transactions.length} transações...`);
        
        // Buscar todas as categorias de uma vez
        const categories = await tx.category.findMany({
          where: { userId },
        });
        
        const categoryMap = new Map(categories.map(c => [c.name, c.id]));
        console.log(`Categorias disponíveis: ${Array.from(categoryMap.keys()).join(', ')}`);
        
        // Importar transações individualmente para capturar erros específicos
        for (let i = 0; i < data.transactions.length; i++) {
          const transaction = data.transactions[i];
          try {
            // Validar campos obrigatórios
            if (!transaction.description || !transaction.amount || !transaction.type || !transaction.date) {
              results.errors.push(`Transação ${i + 1}: campos obrigatórios faltando`);
              continue;
            }

            // Validar tipo
            if (transaction.type !== 'income' && transaction.type !== 'expense') {
              results.errors.push(`Transação ${i + 1} (${transaction.description}): tipo inválido "${transaction.type}"`);
              continue;
            }

            // Converter amount para número
            const amount = typeof transaction.amount === 'number' ? transaction.amount : parseFloat(transaction.amount);
            if (isNaN(amount)) {
              results.errors.push(`Transação ${i + 1} (${transaction.description}): valor inválido "${transaction.amount}"`);
              continue;
            }

            // Converter data
            const date = new Date(transaction.date);
            if (isNaN(date.getTime())) {
              results.errors.push(`Transação ${i + 1} (${transaction.description}): data inválida "${transaction.date}"`);
              continue;
            }

            // Buscar categoria
            const categoryId = transaction.category ? categoryMap.get(transaction.category) : null;

            await tx.transaction.create({
              data: {
                userId,
                description: transaction.description,
                amount,
                type: transaction.type,
                date,
                status: transaction.status || 'completed',
                categoryId,
              },
            });
            results.transactions++;

            // Log a cada 100 transações
            if ((i + 1) % 100 === 0) {
              console.log(`Progresso: ${i + 1}/${data.transactions.length} transações processadas`);
            }
          } catch (err) {
            const errorMsg = `Transação ${i + 1} (${transaction.description || 'sem descrição'}): ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
        console.log(`Total de transações importadas: ${results.transactions}/${data.transactions.length}`);
      }

      // Importar previsões (forecastItems)
      if (data.forecastItems && Array.isArray(data.forecastItems)) {
        console.log(`Importando ${data.forecastItems.length} previsões...`);
        for (const forecast of data.forecastItems) {
          try {
            await tx.forecastItem.create({
              data: {
                userId,
                description: forecast.description,
                amount: parseFloat(forecast.amount) || 0,
                type: forecast.type,
                frequency: forecast.frequency || 'monthly',
                startDate: forecast.startDate ? new Date(forecast.startDate) : new Date(),
                endDate: forecast.endDate ? new Date(forecast.endDate) : null,
                isActive: forecast.isActive !== undefined ? forecast.isActive : true,
              },
            });
            results.forecastItems++;
          } catch (err) {
            const errorMsg = `Erro ao importar previsão ${forecast.description}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar metas financeiras
      if (data.financialGoals && Array.isArray(data.financialGoals)) {
        console.log(`Importando ${data.financialGoals.length} metas financeiras...`);
        for (const goal of data.financialGoals) {
          try {
            await tx.financialGoal.create({
              data: {
                userId,
                name: goal.name,
                targetAmount: goal.targetAmount,
                currentAmount: goal.currentAmount || 0,
                deadline: new Date(goal.deadline),
                category: goal.category,
              },
            });
            results.financialGoals++;
          } catch (err) {
            const errorMsg = `Erro ao importar meta ${goal.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar investimentos
      if (data.investments && Array.isArray(data.investments)) {
        console.log(`Importando ${data.investments.length} investimentos...`);
        for (const investment of data.investments) {
          try {
            await tx.investment.create({
              data: {
                userId,
                name: investment.name,
                type: investment.type,
                initialAmount: investment.initialAmount,
                currentAmount: investment.currentAmount,
                purchaseDate: new Date(investment.purchaseDate),
              },
            });
            results.investments++;
          } catch (err) {
            const errorMsg = `Erro ao importar investimento ${investment.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar veículos
      if (data.vehicles && Array.isArray(data.vehicles)) {
        console.log(`Importando ${data.vehicles.length} veículos...`);
        for (const vehicle of data.vehicles) {
          try {
            // Validar campos obrigatórios
            if (!vehicle.name || typeof vehicle.name !== 'string') {
              results.errors.push(`Erro ao importar veículo undefined: Argument 'name' is missing`);
              continue;
            }
            
            // Suportar tanto licensePlate quanto plate
            const licensePlate = vehicle.licensePlate || vehicle.plate || `IMPORT-${Date.now()}`;
            
            await tx.vehicle.create({
              data: {
                userId,
                name: vehicle.name,
                brand: vehicle.brand || 'Não especificado',
                model: vehicle.model || 'Não especificado',
                year: vehicle.year || new Date().getFullYear(),
                licensePlate,
                logoKey: vehicle.logoKey || null,
                photoUrl: vehicle.photoUrl || null,
              },
            });
            results.vehicles++;
          } catch (err) {
            const errorMsg = `Erro ao importar veículo ${vehicle.name || 'undefined'}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar despesas de veículos
      if (data.vehicleExpenses && Array.isArray(data.vehicleExpenses)) {
        console.log(`Importando ${data.vehicleExpenses.length} despesas de veículos...`);
        
        // Buscar todos os veículos do usuário
        const vehicles = await tx.vehicle.findMany({
          where: { userId },
        });
        
        const vehicleMap = new Map(vehicles.map(v => [v.name, v.id]));
        
        for (const expense of data.vehicleExpenses) {
          try {
            const vehicleId = expense.vehicleName ? vehicleMap.get(expense.vehicleName) : expense.vehicleId;
            
            if (!vehicleId) {
              results.errors.push(`Despesa de veículo ignorada: veículo "${expense.vehicleName || expense.vehicleId}" não encontrado`);
              continue;
            }
            
            await tx.vehicleExpense.create({
              data: {
                vehicleId,
                description: expense.description,
                amount: parseFloat(expense.amount) || 0,
                date: new Date(expense.date),
                category: expense.category || 'maintenance',
                mileage: expense.mileage ? parseInt(expense.mileage) : null,
              },
            });
            results.vehicleExpenses++;
          } catch (err) {
            const errorMsg = `Erro ao importar despesa de veículo: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar reformas
      if (data.renovations && Array.isArray(data.renovations)) {
        console.log(`Importando ${data.renovations.length} reformas...`);
        for (const renovation of data.renovations) {
          try {
            await tx.renovation.create({
              data: {
                userId,
                name: renovation.name,
                description: renovation.description,
                budget: renovation.budget,
                spent: renovation.spent || 0,
                status: renovation.status || 'planning',
                startDate: renovation.startDate ? new Date(renovation.startDate) : null,
                endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              },
            });
            results.renovations++;
          } catch (err) {
            const errorMsg = `Erro ao importar reforma ${renovation.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar viagens
      if (data.travels && Array.isArray(data.travels)) {
        console.log(`Importando ${data.travels.length} viagens...`);
        for (const travel of data.travels) {
          try {
            await tx.travel.create({
              data: {
                userId,
                name: travel.name,
                destination: travel.destination,
                budget: travel.budget,
                spent: travel.spent || 0,
                startDate: new Date(travel.startDate),
                endDate: new Date(travel.endDate),
              },
            });
            results.travels++;
          } catch (err) {
            const errorMsg = `Erro ao importar viagem ${travel.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }
      
      console.log('Importação concluída!', results);
    }, {
      maxWait: 60000, // 60 segundos
      timeout: 60000, // 60 segundos
    });

    return NextResponse.json({
      success: true,
      message: 'Dados importados com sucesso!',
      results: {
        categories: results.categories,
        bankAccounts: results.bankAccounts,
        creditCards: results.creditCards,
        transactions: results.transactions,
        forecastItems: results.forecastItems,
        financialGoals: results.financialGoals,
        investments: results.investments,
        vehicles: results.vehicles,
        vehicleExpenses: results.vehicleExpenses,
        renovations: results.renovations,
        travels: results.travels,
        errors: results.errors.length > 0 ? results.errors : undefined,
      },
    });
  } catch (error) {
    console.error('Erro ao importar dados:', error);
    return NextResponse.json(
      { error: 'Erro ao importar dados', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
