import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { toUtcNoonDate } from '@/lib/transaction-helpers';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userEmail = session.user.email;
    
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    // Validar que o usuário ainda existe
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 401 });
    }

    const body = await request.json();
    const clearExisting = Boolean(body?.clearExisting);

    const firstPayload =
      body?.data && typeof body.data === 'object' && !Array.isArray(body.data)
        ? body.data
        : body?.backupData && typeof body.backupData === 'object' && !Array.isArray(body.backupData)
          ? body.backupData
          : body;

    const data =
      firstPayload?.data && typeof firstPayload.data === 'object' && !Array.isArray(firstPayload.data)
        ? firstPayload.data
        : firstPayload;

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ error: 'Dados de backup não fornecidos' }, { status: 400 });
    }

    const categoriesToImport = Array.isArray((data as any).categories)
      ? (data as any).categories
      : Array.isArray((data as any).customCategories)
        ? (data as any).customCategories
        : [];
    const forecastsToImport = Array.isArray((data as any).forecasts)
      ? (data as any).forecasts
      : Array.isArray((data as any).forecastItems)
        ? (data as any).forecastItems
        : [];
    const travelsToImport = Array.isArray((data as any).travels)
      ? (data as any).travels
      : Array.isArray((data as any).travelEvents)
        ? (data as any).travelEvents
        : [];

    console.log('💾 [BACKUP] Importando dados para:', userEmail);

    // USAR TRANSAÇÃO ÚNICA PARA TODA A IMPORTAÇÃO
    const statsResult = await prisma.$transaction(async (tx) => {
      // Se clearExisting for true, limpar dados existentes primeiro
      if (clearExisting) {
        console.log('🗑️ [BACKUP] Limpando dados existentes...');
        
        await Promise.all([
          // Deletar na ordem correta (dependências primeiro)
          tx.renovationExpense.deleteMany({ where: { userId } }),
          tx.vehicleExpense.deleteMany({ where: { userId } }),
          tx.scheduledMaintenance.deleteMany({ where: { userId } }),
          tx.transaction.deleteMany({ where: { userId } }),
          tx.forecastItem.deleteMany({ where: { userId } }),
          
          // Depois as entidades principais
          tx.renovation.deleteMany({ where: { userId } }),
          tx.travel.deleteMany({ where: { userId } }),
          tx.simulatedRoute.deleteMany({ where: { userId } }),
          tx.material.deleteMany({ where: { userId } }),
          tx.supplier.deleteMany({ where: { userId } }),
          tx.financialGoal.deleteMany({ where: { userId } }),
          tx.investment.deleteMany({ where: { userId } }),
          tx.vehicle.deleteMany({ where: { userId } }),
          tx.creditCard.deleteMany({ where: { userId } }),
          tx.bankAccount.deleteMany({ where: { userId } }),
          tx.category.deleteMany({ where: { userId } }),
        ]);
      }

    // Contar itens importados
    const stats = {
      bankAccounts: 0,
      creditCards: 0,
      vehicles: 0,
      forecasts: 0,
      transactions: 0,
      vehicleExpenses: 0,
      categories: 0,
      investments: 0,
      financialGoals: 0,
      scheduledMaintenances: 0,
      renovations: 0,
      renovationExpenses: 0,
      suppliers: 0,
      materials: 0,
      simulatedRoutes: 0,
      travels: 0,
      errors: [] as string[],
    };

    // Importar dados em ordem (entidades independentes primeiro)
    
    // 1. Categorias
    if (categoriesToImport.length > 0) {
      for (const category of categoriesToImport) {
        try {
          const categoryId =
            typeof category.id === 'string' && category.id.trim().length > 0
              ? category.id
              : null;

          if (categoryId) {
            await tx.category.upsert({
              where: { id: categoryId },
              update: {
                name: category.name,
                type: category.type,
                color: category.color,
                icon: category.icon,
                userId,
                familyId: category.familyId,
                updatedAt: new Date(category.updatedAt || new Date())
              },
              create: {
                ...category,
                userId,
                createdAt: new Date(category.createdAt || new Date()),
                updatedAt: new Date(category.updatedAt || new Date())
              }
            });
          } else {
            const existingCategory = await tx.category.findFirst({
              where: {
                userId,
                name: category.name,
                familyId: category.familyId ?? null,
              },
              select: { id: true },
            });

            if (existingCategory) {
              await tx.category.update({
                where: { id: existingCategory.id },
                data: {
                  type: category.type,
                  color: category.color,
                  icon: category.icon,
                  updatedAt: new Date(category.updatedAt || new Date())
                }
              });
            } else {
              await tx.category.create({
                data: {
                  userId,
                  name: category.name,
                  type: category.type,
                  color: category.color,
                  icon: category.icon,
                  familyId: category.familyId,
                  createdAt: new Date(category.createdAt || new Date()),
                  updatedAt: new Date(category.updatedAt || new Date())
                }
              });
            }
          }
          stats.categories++;
        } catch (error) {
          const msg = `Categoria: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar categoria:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 2. Contas Bancárias
    if (data.bankAccounts && Array.isArray(data.bankAccounts)) {
      for (const account of data.bankAccounts) {
        try {
          const { bankName, ...accountRest } = account as any;
          let accountType = accountRest.accountType || 'corrente';
          if (accountType === 'checking') accountType = 'corrente';
          if (accountType === 'savings') accountType = 'poupança';
          if (accountType === 'investment') accountType = 'investimento';

          await tx.bankAccount.create({
            data: {
              ...accountRest,
              name: accountRest.name || bankName,
              accountType,
              balance: Number(accountRest.balance ?? 0),
              accountLimit: accountRest.accountLimit !== undefined && accountRest.accountLimit !== null
                ? Number(accountRest.accountLimit)
                : undefined,
              userId,
              createdAt: new Date(accountRest.createdAt || new Date()),
              updatedAt: new Date(accountRest.updatedAt || new Date())
            }
          });
          stats.bankAccounts++;
        } catch (error) {
          const msg = `Conta Bancária: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar conta bancária:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 3. Cartões de Crédito
    if (data.creditCards && Array.isArray(data.creditCards)) {
      for (const card of data.creditCards) {
        try {
          const { bankName, cardFlag, creditLimit, dueDateDay, ...cardRest } = card as any;
          const dueDay = Number(cardRest.dueDay ?? dueDateDay ?? 10);
          const closingDay = Number(cardRest.closingDay ?? Math.max(1, dueDay - 5));

          await tx.creditCard.create({
            data: {
              ...cardRest,
              name: cardRest.name || bankName,
              cardNumber: cardRest.cardNumber || cardFlag,
              limit: Number(cardRest.limit ?? creditLimit ?? 0),
              dueDay,
              closingDay,
              currentBalance: Number(cardRest.currentBalance ?? 0),
              userId,
              createdAt: new Date(cardRest.createdAt || new Date()),
              updatedAt: new Date(cardRest.updatedAt || new Date())
            }
          });
          stats.creditCards++;
        } catch (error) {
          const msg = `Cartão de Crédito: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar cartão de crédito:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 4. Veículos
    if (data.vehicles && Array.isArray(data.vehicles)) {
      for (const vehicle of data.vehicles) {
        try {
          await tx.vehicle.create({
            data: {
              ...vehicle,
              userId,
              createdAt: new Date(vehicle.createdAt || new Date()),
              updatedAt: new Date(vehicle.updatedAt || new Date())
            }
          });
          stats.vehicles++;
        } catch (error) {
          const msg = `Veículo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar veículo:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 5. Investimentos
    if (data.investments && Array.isArray(data.investments)) {
      for (const investment of data.investments) {
        try {
          await tx.investment.create({
            data: {
              ...investment,
              userId,
              purchaseDate: new Date(investment.purchaseDate),
              createdAt: new Date(investment.createdAt || new Date()),
              updatedAt: new Date(investment.updatedAt || new Date())
            }
          });
          stats.investments++;
        } catch (error) {
          const msg = `Investimento: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar investimento:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 6. Metas Financeiras
    if (data.financialGoals && Array.isArray(data.financialGoals)) {
      for (const goal of data.financialGoals) {
        try {
          await tx.financialGoal.create({
            data: {
              ...goal,
              userId,
              deadline: new Date(goal.deadline),
              createdAt: new Date(goal.createdAt || new Date()),
              updatedAt: new Date(goal.updatedAt || new Date())
            }
          });
          stats.financialGoals++;
        } catch (error) {
          const msg = `Meta Financeira: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar meta financeira:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 7. Fornecedores
    if (data.suppliers && Array.isArray(data.suppliers)) {
      for (const supplier of data.suppliers) {
        try {
          await tx.supplier.create({
            data: {
              ...supplier,
              userId,
              createdAt: new Date(supplier.createdAt || new Date()),
              updatedAt: new Date(supplier.updatedAt || new Date())
            }
          });
          stats.suppliers++;
        } catch (error) {
          const msg = `Fornecedor: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar fornecedor:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 8. Materiais
    if (data.materials && Array.isArray(data.materials)) {
      for (const material of data.materials) {
        try {
          await tx.material.create({
            data: {
              ...material,
              userId,
              createdAt: new Date(material.createdAt || new Date()),
              updatedAt: new Date(material.updatedAt || new Date())
            }
          });
          stats.materials++;
        } catch (error) {
          const msg = `Material: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar material:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 9. Renovações
    if (data.renovations && Array.isArray(data.renovations)) {
      for (const renovation of data.renovations) {
        try {
          await tx.renovation.create({
            data: {
              ...renovation,
              userId,
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              createdAt: new Date(renovation.createdAt || new Date()),
              updatedAt: new Date(renovation.updatedAt || new Date())
            }
          });
          stats.renovations++;
        } catch (error) {
          const msg = `Renovação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar renovação:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 10. Viagens
    if (travelsToImport.length > 0) {
      for (const travel of travelsToImport) {
        try {
          await tx.travel.create({
            data: {
              ...travel,
              userId,
              startDate: new Date(travel.startDate),
              endDate: new Date(travel.endDate),
              createdAt: new Date(travel.createdAt || new Date()),
              updatedAt: new Date(travel.updatedAt || new Date())
            }
          });
          stats.travels++;
        } catch (error) {
          const msg = `Viagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar viagem:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 11. Rotas Simuladas
    if (data.simulatedRoutes && Array.isArray(data.simulatedRoutes)) {
      for (const route of data.simulatedRoutes) {
        try {
          await tx.simulatedRoute.create({
            data: {
              ...route,
              userId,
              createdAt: new Date(route.createdAt || new Date()),
              updatedAt: new Date(route.updatedAt || new Date())
            }
          });
          stats.simulatedRoutes++;
        } catch (error) {
          const msg = `Rota Simulada: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar rota simulada:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 12. Transações
    if (data.transactions && Array.isArray(data.transactions)) {
      for (const transaction of data.transactions) {
        try {
          await tx.transaction.create({
            data: {
              ...transaction,
              userId,
              date: toUtcNoonDate(transaction.date),
              status: transaction.status === 'paid' ? 'completed' : transaction.status || 'completed',
              createdAt: new Date(transaction.createdAt || new Date()),
              updatedAt: new Date(transaction.updatedAt || new Date())
            }
          });
          stats.transactions++;
        } catch (error) {
          const msg = `Transação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar transação:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 13. Previsões
    if (forecastsToImport.length > 0) {
      for (const forecast of forecastsToImport) {
        try {
          await tx.forecastItem.create({
            data: {
              ...forecast,
              userId,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              createdAt: new Date(forecast.createdAt || new Date()),
              updatedAt: new Date(forecast.updatedAt || new Date())
            }
          });
          stats.forecasts++;
        } catch (error) {
          const msg = `Previsão: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar previsão:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 14. Despesas de Veículos
    if (data.vehicleExpenses && Array.isArray(data.vehicleExpenses)) {
      for (const expense of data.vehicleExpenses) {
        try {
          await tx.vehicleExpense.create({
            data: {
              ...expense,
              userId,
              date: new Date(expense.date),
              createdAt: new Date(expense.createdAt || new Date()),
              updatedAt: new Date(expense.updatedAt || new Date())
            }
          });
          stats.vehicleExpenses++;
        } catch (error) {
          const msg = `Despesa de Veículo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar despesa de veículo:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 15. Manutenções Agendadas
    if (data.scheduledMaintenances && Array.isArray(data.scheduledMaintenances)) {
      for (const maintenance of data.scheduledMaintenances) {
        try {
          await tx.scheduledMaintenance.create({
            data: {
              ...maintenance,
              userId,
              date: new Date(maintenance.date),
              createdAt: new Date(maintenance.createdAt || new Date()),
              updatedAt: new Date(maintenance.updatedAt || new Date())
            }
          });
          stats.scheduledMaintenances++;
        } catch (error) {
          const msg = `Manutenção Agendada: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar manutenção agendada:', msg);
          stats.errors.push(msg);
        }
      }
    }

    // 16. Despesas de Renovação
    if (data.renovationExpenses && Array.isArray(data.renovationExpenses)) {
      for (const expense of data.renovationExpenses) {
        try {
          await tx.renovationExpense.create({
            data: {
              ...expense,
              userId,
              date: new Date(expense.date),
              createdAt: new Date(expense.createdAt || new Date()),
              updatedAt: new Date(expense.updatedAt || new Date())
            }
          });
          stats.renovationExpenses++;
        } catch (error) {
          const msg = `Despesa de renovação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          console.error('❌ Erro ao importar despesa de renovação:', msg);
          stats.errors.push(msg);
        }
      }
    }

    return stats;
    });
    console.log('✅ [BACKUP] Importação concluída:', statsResult);

    return NextResponse.json({
      success: true,
      message: 'Backup importado com sucesso',
      stats: statsResult
    });

  } catch (error) {
    console.error('❌ [BACKUP] Erro na importação:', error);
    return NextResponse.json({
      error: 'Erro ao importar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
