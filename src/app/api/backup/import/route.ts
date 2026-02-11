import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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
    const { data, clearExisting = false } = body;

    if (!data) {
      return NextResponse.json({ error: 'Dados de backup não fornecidos' }, { status: 400 });
    }

    console.log('💾 [BACKUP] Importando dados para:', userEmail);

    // USAR TRANSAÇÃO ÚNICA PARA TODA A IMPORTAÇÃO
    const stats = await prisma.$transaction(async (tx) => {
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
      travels: 0
    };

    // Importar dados em ordem (entidades independentes primeiro)
    
    // 1. Categorias
    if (data.categories && Array.isArray(data.categories)) {
      for (const category of data.categories) {
        try {
          await prisma.category.create({
            data: {
              ...category,
              userId,
              id: undefined, // Gerar novo ID
              createdAt: new Date(category.createdAt || new Date()),
              updatedAt: new Date(category.updatedAt || new Date())
            }
          });
          stats.categories++;
        } catch (error) {
          console.error('Erro ao importar categoria:', error);
        }
      }
    }

    // 2. Contas Bancárias
    if (data.bankAccounts && Array.isArray(data.bankAccounts)) {
      for (const account of data.bankAccounts) {
        try {
          await prisma.bankAccount.create({
            data: {
              ...account,
              userId,
              id: undefined,
              createdAt: new Date(account.createdAt || new Date()),
              updatedAt: new Date(account.updatedAt || new Date())
            }
          });
          stats.bankAccounts++;
        } catch (error) {
          console.error('Erro ao importar conta bancária:', error);
        }
      }
    }

    // 3. Cartões de Crédito
    if (data.creditCards && Array.isArray(data.creditCards)) {
      for (const card of data.creditCards) {
        try {
          await prisma.creditCard.create({
            data: {
              ...card,
              userId,
              id: undefined,
              createdAt: new Date(card.createdAt || new Date()),
              updatedAt: new Date(card.updatedAt || new Date())
            }
          });
          stats.creditCards++;
        } catch (error) {
          console.error('Erro ao importar cartão de crédito:', error);
        }
      }
    }

    // 4. Veículos
    if (data.vehicles && Array.isArray(data.vehicles)) {
      for (const vehicle of data.vehicles) {
        try {
          await prisma.vehicle.create({
            data: {
              ...vehicle,
              userId,
              id: undefined,
              createdAt: new Date(vehicle.createdAt || new Date()),
              updatedAt: new Date(vehicle.updatedAt || new Date())
            }
          });
          stats.vehicles++;
        } catch (error) {
          console.error('Erro ao importar veículo:', error);
        }
      }
    }

    // 5. Investimentos
    if (data.investments && Array.isArray(data.investments)) {
      for (const investment of data.investments) {
        try {
          await prisma.investment.create({
            data: {
              ...investment,
              userId,
              id: undefined,
              purchaseDate: new Date(investment.purchaseDate),
              createdAt: new Date(investment.createdAt || new Date()),
              updatedAt: new Date(investment.updatedAt || new Date())
            }
          });
          stats.investments++;
        } catch (error) {
          console.error('Erro ao importar investimento:', error);
        }
      }
    }

    // 6. Metas Financeiras
    if (data.financialGoals && Array.isArray(data.financialGoals)) {
      for (const goal of data.financialGoals) {
        try {
          await prisma.financialGoal.create({
            data: {
              ...goal,
              userId,
              id: undefined,
              deadline: new Date(goal.deadline),
              createdAt: new Date(goal.createdAt || new Date()),
              updatedAt: new Date(goal.updatedAt || new Date())
            }
          });
          stats.financialGoals++;
        } catch (error) {
          console.error('Erro ao importar meta financeira:', error);
        }
      }
    }

    // 7. Fornecedores
    if (data.suppliers && Array.isArray(data.suppliers)) {
      for (const supplier of data.suppliers) {
        try {
          await prisma.supplier.create({
            data: {
              ...supplier,
              userId,
              id: undefined,
              createdAt: new Date(supplier.createdAt || new Date()),
              updatedAt: new Date(supplier.updatedAt || new Date())
            }
          });
          stats.suppliers++;
        } catch (error) {
          console.error('Erro ao importar fornecedor:', error);
        }
      }
    }

    // 8. Materiais
    if (data.materials && Array.isArray(data.materials)) {
      for (const material of data.materials) {
        try {
          await prisma.material.create({
            data: {
              ...material,
              userId,
              id: undefined,
              createdAt: new Date(material.createdAt || new Date()),
              updatedAt: new Date(material.updatedAt || new Date())
            }
          });
          stats.materials++;
        } catch (error) {
          console.error('Erro ao importar material:', error);
        }
      }
    }

    // 9. Renovações
    if (data.renovations && Array.isArray(data.renovations)) {
      for (const renovation of data.renovations) {
        try {
          await prisma.renovation.create({
            data: {
              ...renovation,
              userId,
              id: undefined,
              startDate: renovation.startDate ? new Date(renovation.startDate) : null,
              endDate: renovation.endDate ? new Date(renovation.endDate) : null,
              createdAt: new Date(renovation.createdAt || new Date()),
              updatedAt: new Date(renovation.updatedAt || new Date())
            }
          });
          stats.renovations++;
        } catch (error) {
          console.error('Erro ao importar renovação:', error);
        }
      }
    }

    // 10. Viagens
    if (data.travels && Array.isArray(data.travels)) {
      for (const travel of data.travels) {
        try {
          await prisma.travel.create({
            data: {
              ...travel,
              userId,
              id: undefined,
              startDate: new Date(travel.startDate),
              endDate: new Date(travel.endDate),
              createdAt: new Date(travel.createdAt || new Date()),
              updatedAt: new Date(travel.updatedAt || new Date())
            }
          });
          stats.travels++;
        } catch (error) {
          console.error('Erro ao importar viagem:', error);
        }
      }
    }

    // 11. Rotas Simuladas
    if (data.simulatedRoutes && Array.isArray(data.simulatedRoutes)) {
      for (const route of data.simulatedRoutes) {
        try {
          await prisma.simulatedRoute.create({
            data: {
              ...route,
              userId,
              id: undefined,
              createdAt: new Date(route.createdAt || new Date()),
              updatedAt: new Date(route.updatedAt || new Date())
            }
          });
          stats.simulatedRoutes++;
        } catch (error) {
          console.error('Erro ao importar rota simulada:', error);
        }
      }
    }

    // 12. Transações
    if (data.transactions && Array.isArray(data.transactions)) {
      for (const transaction of data.transactions) {
        try {
          await prisma.transaction.create({
            data: {
              ...transaction,
              userId,
              id: undefined,
              date: new Date(transaction.date),
              createdAt: new Date(transaction.createdAt || new Date()),
              updatedAt: new Date(transaction.updatedAt || new Date())
            }
          });
          stats.transactions++;
        } catch (error) {
          console.error('Erro ao importar transação:', error);
        }
      }
    }

    // 13. Previsões
    if (data.forecasts && Array.isArray(data.forecasts)) {
      for (const forecast of data.forecasts) {
        try {
          await prisma.forecastItem.create({
            data: {
              ...forecast,
              userId,
              id: undefined,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              createdAt: new Date(forecast.createdAt || new Date()),
              updatedAt: new Date(forecast.updatedAt || new Date())
            }
          });
          stats.forecasts++;
        } catch (error) {
          console.error('Erro ao importar previsão:', error);
        }
      }
    }

    // 14. Despesas de Veículos
    if (data.vehicleExpenses && Array.isArray(data.vehicleExpenses)) {
      for (const expense of data.vehicleExpenses) {
        try {
          await prisma.vehicleExpense.create({
            data: {
              ...expense,
              userId,
              id: undefined,
              date: new Date(expense.date),
              createdAt: new Date(expense.createdAt || new Date()),
              updatedAt: new Date(expense.updatedAt || new Date())
            }
          });
          stats.vehicleExpenses++;
        } catch (error) {
          console.error('Erro ao importar despesa de veículo:', error);
        }
      }
    }

    // 15. Manutenções Agendadas
    if (data.scheduledMaintenances && Array.isArray(data.scheduledMaintenances)) {
      for (const maintenance of data.scheduledMaintenances) {
        try {
          await prisma.scheduledMaintenance.create({
            data: {
              ...maintenance,
              userId,
              id: undefined,
              date: new Date(maintenance.date),
              createdAt: new Date(maintenance.createdAt || new Date()),
              updatedAt: new Date(maintenance.updatedAt || new Date())
            }
          });
          stats.scheduledMaintenances++;
        } catch (error) {
          console.error('Erro ao importar manutenção agendada:', error);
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
              id: undefined,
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

    console.log('✅ [BACKUP] Importação concluída:', stats);

    return NextResponse.json({
      success: true,
      message: 'Backup importado com sucesso',
      stats
    });

  } catch (error) {
    console.error('❌ [BACKUP] Erro na importação:', error);
    return NextResponse.json({
      error: 'Erro ao importar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
