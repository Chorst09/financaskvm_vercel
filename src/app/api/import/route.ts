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

    // Suportar tanto estrutura antiga quanto nova
    // Nova estrutura: { metadata, stats, data: { ... } }
    // Antiga estrutura: { transactions, bankAccounts, ... }
    const backupData = data.data || data;

    // Log para debug - mostrar estrutura recebida
    console.log('Estrutura do backup recebido:', {
      hasMetadata: !!data.metadata,
      hasStats: !!data.stats,
      hasDataWrapper: !!data.data,
      categories: backupData.categories?.length || 0,
      bankAccounts: backupData.bankAccounts?.length || 0,
      creditCards: backupData.creditCards?.length || 0,
      transactions: backupData.transactions?.length || 0,
      forecastItems: (backupData.forecastItems || backupData.forecasts)?.length || 0,
      financialGoals: backupData.financialGoals?.length || 0,
      investments: backupData.investments?.length || 0,
      vehicles: backupData.vehicles?.length || 0,
      vehicleExpenses: backupData.vehicleExpenses?.length || 0,
      renovations: backupData.renovations?.length || 0,
      travels: backupData.travels?.length || 0,
    });

    const results = {
      categories: 0,
      bankAccounts: 0,
      creditCards: 0,
      transactions: 0,
      forecastItems: 0,
      financialGoals: 0,
      goalContributions: 0,
      investments: 0,
      vehicles: 0,
      vehicleExpenses: 0,
      renovations: 0,
      travels: 0,
      errors: [] as string[],
    };

    const goalsNeedingBalanceRecalc = new Set<string>();

    // Importar sem transação para permitir importação parcial
    console.log('Iniciando importação...');
    
    // Importar categorias (se existirem) - suportar tanto 'categories' quanto 'customCategories'
    const categories = backupData.categories || backupData.customCategories || [];
    if (categories && Array.isArray(categories) && categories.length > 0) {
      console.log(`Importando ${categories.length} categorias...`);
      for (const cat of categories) {
        try {
          await prisma.category.upsert({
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
      if (backupData.bankAccounts && Array.isArray(backupData.bankAccounts)) {
        console.log(`Importando ${backupData.bankAccounts.length} contas bancárias...`);
        for (const account of backupData.bankAccounts) {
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
            
            await prisma.bankAccount.upsert({
              where: {
                userId_accountNumber: {
                  userId,
                  accountNumber,
                },
              },
              create: {
                userId,
                name: accountName,
                accountNumber,
                balance: parseFloat(account.balance) || 0,
                accountType,
                logoKey: account.logoKey || null,
                photoUrl: account.photoUrl || null,
              },
              update: {
                name: accountName,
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
      if (backupData.creditCards && Array.isArray(backupData.creditCards)) {
        console.log(`Importando ${backupData.creditCards.length} cartões de crédito...`);
        for (const card of backupData.creditCards) {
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
            
            await prisma.creditCard.upsert({
              where: {
                userId_cardNumber: {
                  userId,
                  cardNumber,
                },
              },
              create: {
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
              update: {
                name: cardName,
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
      if (backupData.transactions && Array.isArray(backupData.transactions)) {
        console.log(`Importando ${backupData.transactions.length} transações...`);
        
        // Buscar todas as categorias de uma vez
        const categories = await prisma.category.findMany({
          where: { userId },
        });
        
        const categoryMap = new Map(categories.map(c => [c.name, c.id]));
        console.log(`Categorias disponíveis: ${Array.from(categoryMap.keys()).join(', ')}`);
        
        // Importar transações individualmente para capturar erros específicos
        for (let i = 0; i < backupData.transactions.length; i++) {
          const transaction = backupData.transactions[i];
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

            await prisma.transaction.create({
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
              console.log(`Progresso: ${i + 1}/${backupData.transactions.length} transações processadas`);
            }
          } catch (err) {
            const errorMsg = `Transação ${i + 1} (${transaction.description || 'sem descrição'}): ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
        console.log(`Total de transações importadas: ${results.transactions}/${backupData.transactions.length}`);
      }

      // Importar previsões (forecastItems ou forecasts)
      const forecasts = backupData.forecastItems || backupData.forecasts || [];
      if (forecasts && Array.isArray(forecasts) && forecasts.length > 0) {
        console.log(`Importando ${forecasts.length} previsões...`);
        for (const forecast of forecasts) {
          try {
            await prisma.forecastItem.create({
              data: {
                userId,
                description: forecast.description,
                amount: parseFloat(forecast.amount),
                type: forecast.type,
                category: forecast.category,
                date: new Date(forecast.date),
                dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
                creditCardId: forecast.creditCardId || null,
                explicitBankName: forecast.explicitBankName || null,
                bankAccountId: forecast.bankAccountId || null,
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId || null,
                currentInstallment: forecast.currentInstallment || null,
                totalInstallments: forecast.totalInstallments || null,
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
      if (backupData.financialGoals && Array.isArray(backupData.financialGoals)) {
        console.log(`Importando ${backupData.financialGoals.length} metas financeiras...`);
        for (const goal of backupData.financialGoals) {
          try {
            // Validar campos obrigatórios
            if (!goal.name || typeof goal.name !== 'string') {
              results.errors.push(`Erro ao importar meta undefined: Argument 'name' is missing`);
              continue;
            }
            
            // Suportar tanto deadline quanto endDate
            const deadlineValue = goal.deadline || goal.endDate;
            if (!deadlineValue) {
              results.errors.push(`Erro ao importar meta ${goal.name}: deadline é obrigatório`);
              continue;
            }
            
            // Validar data
            const deadline = new Date(deadlineValue);
            if (isNaN(deadline.getTime())) {
              results.errors.push(`Erro ao importar meta ${goal.name}: Invalid Date '${deadlineValue}'`);
              continue;
            }
            
            const goalId =
              typeof goal.id === 'string' && goal.id.trim().length > 0
                ? goal.id.trim()
                : null;

            const hasExplicitCurrentAmount =
              goal.currentAmount !== undefined &&
              goal.currentAmount !== null &&
              goal.currentAmount !== '';

            const currentAmount = hasExplicitCurrentAmount
              ? parseFloat(goal.currentAmount) || 0
              : 0;

            // Suportar startDate quando existir no backup
            const startDateValue = goal.startDate || null;
            const startDateParsed = startDateValue ? new Date(startDateValue) : null;
            const startDate =
              startDateParsed && !isNaN(startDateParsed.getTime())
                ? startDateParsed
                : undefined;

            // Campos novos do módulo (fallbacks seguros)
            const allowedStatuses = new Set(['active', 'paused', 'achieved', 'cancelled']);
            const statusRaw = typeof goal.status === 'string' ? goal.status : '';
            const status = allowedStatuses.has(statusRaw) ? statusRaw : 'active';

            const priorityRaw = parseInt(goal.priority, 10);
            const priority =
              Number.isFinite(priorityRaw) && priorityRaw >= 1 && priorityRaw <= 5
                ? priorityRaw
                : 3;

            const goalData = {
              userId,
              name: goal.name,
              description: goal.description || null,
              targetAmount: parseFloat(goal.targetAmount) || 0,
              currentAmount,
              startDate,
              deadline,
              category: goal.category || null,
              priority,
              status,
            };

            const savedGoal = goalId
              ? await prisma.financialGoal.upsert({
                  where: { id: goalId },
                  create: { id: goalId, ...goalData },
                  update: goalData,
                })
              : await prisma.financialGoal.create({ data: goalData });

            if (!hasExplicitCurrentAmount) {
              goalsNeedingBalanceRecalc.add(savedGoal.id);
            }
            results.financialGoals++;
          } catch (err) {
            const errorMsg = `Erro ao importar meta ${goal.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar contribuições/retiradas de metas (se existirem)
      if (backupData.goalContributions && Array.isArray(backupData.goalContributions)) {
        console.log(`Importando ${backupData.goalContributions.length} transferências de metas...`);

        const netByGoalId = new Map<string, number>();

        for (const raw of backupData.goalContributions) {
          try {
            if (!raw.goalId || typeof raw.goalId !== 'string') {
              results.errors.push(`Erro ao importar transferência de meta: goalId ausente`);
              continue;
            }

            const goalId = raw.goalId;

            // Validar se a meta existe no banco para este usuário
            const goalExists = await prisma.financialGoal.findFirst({
              where: { id: goalId, userId },
              select: { id: true },
            });

            if (!goalExists) {
              results.errors.push(`Erro ao importar transferência: meta não encontrada (${goalId})`);
              continue;
            }

            const date = new Date(raw.date);
            if (isNaN(date.getTime())) {
              results.errors.push(`Erro ao importar transferência: data inválida (${raw.date})`);
              continue;
            }

            const rawAmount = parseFloat(raw.amount) || 0;
            if (!rawAmount) continue;

            const typeRaw = typeof raw.type === 'string' ? raw.type : '';
            const type =
              typeRaw === 'withdrawal' || rawAmount < 0 ? 'withdrawal' : 'contribution';
            const amount = Math.abs(rawAmount);

            const description =
              (typeof raw.description === 'string' && raw.description.trim().length > 0)
                ? raw.description.trim()
                : 'Importado';

            const contributionId =
              typeof raw.id === 'string' && raw.id.trim().length > 0
                ? raw.id.trim()
                : null;

            if (contributionId) {
              await prisma.financialGoalContribution.upsert({
                where: { id: contributionId },
                create: {
                  id: contributionId,
                  userId,
                  goalId,
                  date,
                  type,
                  amount,
                  description,
                },
                update: {
                  userId,
                  goalId,
                  date,
                  type,
                  amount,
                  description,
                },
              });
            } else {
              await prisma.financialGoalContribution.create({
                data: {
                  userId,
                  goalId,
                  date,
                  type,
                  amount,
                  description,
                },
              });
            }

            results.goalContributions++;

            const signed = type === 'withdrawal' ? -amount : amount;
            netByGoalId.set(goalId, (netByGoalId.get(goalId) || 0) + signed);
          } catch (err) {
            const errorMsg = `Erro ao importar transferência de meta: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }

        // Recalcular saldo da meta para casos em que o backup não traz currentAmount
        for (const goalId of goalsNeedingBalanceRecalc) {
          try {
            const net = netByGoalId.get(goalId) || 0;
            await prisma.financialGoal.update({
              where: { id: goalId },
              data: { currentAmount: Math.max(0, net) },
            });
          } catch (err) {
            const errorMsg = `Erro ao recalcular saldo da meta ${goalId}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar investimentos
      if (backupData.investments && Array.isArray(backupData.investments)) {
        console.log(`Importando ${backupData.investments.length} investimentos...`);
        for (const investment of backupData.investments) {
          try {
            await prisma.investment.create({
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
      if (backupData.vehicles && Array.isArray(backupData.vehicles)) {
        console.log(`Importando ${backupData.vehicles.length} veículos...`);
        for (const vehicle of backupData.vehicles) {
          try {
            // Validar campos obrigatórios
            if (!vehicle.name || typeof vehicle.name !== 'string') {
              results.errors.push(`Erro ao importar veículo undefined: Argument 'name' is missing`);
              continue;
            }
            
            // Suportar tanto licensePlate quanto plate
            const licensePlate = vehicle.licensePlate || vehicle.plate || `IMPORT-${Date.now()}`;
            
            await prisma.vehicle.upsert({
              where: {
                userId_licensePlate: {
                  userId,
                  licensePlate,
                },
              },
              create: {
                userId,
                name: vehicle.name,
                brand: vehicle.brand || 'Não especificado',
                model: vehicle.model || 'Não especificado',
                year: vehicle.year || new Date().getFullYear(),
                licensePlate,
              },
              update: {
                name: vehicle.name,
                brand: vehicle.brand || 'Não especificado',
                model: vehicle.model || 'Não especificado',
                year: vehicle.year || new Date().getFullYear(),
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
      if (backupData.vehicleExpenses && Array.isArray(backupData.vehicleExpenses)) {
        console.log(`Importando ${backupData.vehicleExpenses.length} despesas de veículos...`);
        
        // Buscar todos os veículos do usuário
        const vehicles = await prisma.vehicle.findMany({
          where: { userId },
        });
        const vehicleMap = new Map(vehicles.map(v => [v.licensePlate, v.id]));
        
        for (const expense of backupData.vehicleExpenses) {
          try {
            // Encontrar veículo pelo licensePlate ou vehicleId
            let vehicleId = expense.vehicleId;
            if (!vehicleId && expense.vehicleLicensePlate) {
              vehicleId = vehicleMap.get(expense.vehicleLicensePlate);
            }
            
            if (!vehicleId) {
              results.errors.push(`Despesa de veículo ${expense.description}: veículo não encontrado`);
              continue;
            }
            
            await prisma.vehicleExpense.create({
              data: {
                userId,
                vehicleId,
                description: expense.description,
                amount: parseFloat(expense.amount),
                type: expense.type,
                date: new Date(expense.date),
                odometer: expense.odometer || null,
                fuelType: expense.fuelType || null,
                quantity: expense.quantity || null,
                pricePerLiter: expense.pricePerLiter || null,
                maintenanceType: expense.maintenanceType || null,
                station: expense.station || null,
              },
            });
            results.vehicleExpenses++;
          } catch (err) {
            const errorMsg = `Erro ao importar despesa de veículo ${expense.description}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar reformas
      if (backupData.renovations && Array.isArray(backupData.renovations)) {
        console.log(`Importando ${backupData.renovations.length} reformas...`);
        for (const renovation of backupData.renovations) {
          try {
            await prisma.renovation.create({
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
      if (backupData.travels && Array.isArray(backupData.travels)) {
        console.log(`Importando ${backupData.travels.length} viagens...`);
        for (const travel of backupData.travels) {
          try {
            await prisma.travel.create({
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
        goalContributions: results.goalContributions,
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
