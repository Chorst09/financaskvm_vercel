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
    const data = await request.json();

    // Validar estrutura do backup
    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Dados inválidos' },
        { status: 400 }
      );
    }

    const results = {
      categories: 0,
      bankAccounts: 0,
      creditCards: 0,
      transactions: 0,
      financialGoals: 0,
      investments: 0,
      vehicles: 0,
      renovations: 0,
      travels: 0,
      errors: [] as string[],
    };

    // Importar em uma transação com timeout maior (60 segundos)
    await prisma.$transaction(async (tx) => {
      console.log('Iniciando importação...');
      
      // Importar categorias (se existirem)
      if (data.categories && Array.isArray(data.categories)) {
        console.log(`Importando ${data.categories.length} categorias...`);
        for (const cat of data.categories) {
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
            // Gerar número de conta único
            const accountNumber = account.accountNumber || `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            await tx.bankAccount.create({
              data: {
                userId,
                name: account.name,
                accountNumber,
                balance: parseFloat(account.balance) || 0,
                accountType: account.accountType || 'corrente',
              },
            });
            results.bankAccounts++;
          } catch (err) {
            const errorMsg = `Erro ao importar conta ${account.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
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
            // Gerar número de cartão único
            const cardNumber = card.cardNumber || `****-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
            
            await tx.creditCard.create({
              data: {
                userId,
                name: card.name,
                cardNumber,
                limit: parseFloat(card.limit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay) || 10,
                closingDay: parseInt(card.closingDay) || 5,
              },
            });
            results.creditCards++;
          } catch (err) {
            const errorMsg = `Erro ao importar cartão ${card.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar transações (em lote para melhor performance)
      if (data.transactions && Array.isArray(data.transactions)) {
        console.log(`Importando ${data.transactions.length} transações...`);
        
        // Buscar todas as categorias de uma vez
        const categories = await tx.category.findMany({
          where: { userId },
        });
        
        const categoryMap = new Map(categories.map(c => [c.name, c.id]));
        
        const transactionsToCreate = data.transactions.map(transaction => ({
          userId,
          description: transaction.description,
          amount: transaction.amount,
          type: transaction.type,
          date: new Date(transaction.date),
          status: transaction.status || 'completed',
          categoryId: transaction.category ? categoryMap.get(transaction.category) : null,
        }));
        
        // Criar em lotes de 100
        for (let i = 0; i < transactionsToCreate.length; i += 100) {
          const batch = transactionsToCreate.slice(i, i + 100);
          try {
            const result = await tx.transaction.createMany({
              data: batch,
              skipDuplicates: true,
            });
            results.transactions += result.count;
            console.log(`Lote ${i}-${i+100}: ${result.count} transações importadas`);
          } catch (err) {
            const errorMsg = `Erro ao importar lote de transações ${i}-${i+100}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`;
            console.error(errorMsg);
            results.errors.push(errorMsg);
          }
        }
      }

      // Importar metas financeiras
      if (data.financialGoals && Array.isArray(data.financialGoals)) {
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
          } catch (err) {
            console.error('Erro ao importar meta:', goal.name, err);
          }
        }
      }

      // Importar investimentos
      if (data.investments && Array.isArray(data.investments)) {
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
          } catch (err) {
            console.error('Erro ao importar investimento:', investment.name, err);
          }
        }
      }

      // Importar veículos
      if (data.vehicles && Array.isArray(data.vehicles)) {
        for (const vehicle of data.vehicles) {
          try {
            await tx.vehicle.create({
              data: {
                userId,
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: vehicle.year,
                licensePlate: vehicle.licensePlate || `IMPORT-${Date.now()}`,
              },
            });
          } catch (err) {
            console.error('Erro ao importar veículo:', vehicle.name, err);
          }
        }
      }

      // Importar reformas
      if (data.renovations && Array.isArray(data.renovations)) {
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
          } catch (err) {
            console.error('Erro ao importar reforma:', renovation.name, err);
          }
        }
      }

      // Importar viagens
      if (data.travels && Array.isArray(data.travels)) {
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
          } catch (err) {
            console.error('Erro ao importar viagem:', travel.name, err);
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
        financialGoals: results.financialGoals,
        investments: results.investments,
        vehicles: results.vehicles,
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
