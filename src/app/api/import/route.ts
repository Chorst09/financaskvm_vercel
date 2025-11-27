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

    // Importar em uma transação com timeout maior (60 segundos)
    await prisma.$transaction(async (tx) => {
      console.log('Iniciando importação...');
      
      // Importar categorias (se existirem)
      if (data.categories && Array.isArray(data.categories)) {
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
          } catch (err) {
            console.error('Erro ao importar categoria:', cat.name, err);
            // Continuar com as outras categorias
          }
        }
      }

      // Importar contas bancárias
      if (data.bankAccounts && Array.isArray(data.bankAccounts)) {
        for (const account of data.bankAccounts) {
          try {
            // Gerar número de conta único
            const accountNumber = account.accountNumber || `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            await tx.bankAccount.create({
              data: {
                userId,
                name: account.name,
                accountNumber,
                balance: account.balance || 0,
                accountType: account.accountType || 'corrente',
              },
            });
          } catch (err) {
            console.error('Erro ao importar conta bancária:', account.name, err);
          }
        }
      }

      // Importar cartões de crédito
      if (data.creditCards && Array.isArray(data.creditCards)) {
        for (const card of data.creditCards) {
          try {
            // Gerar número de cartão único
            const cardNumber = card.cardNumber || `****-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
            
            await tx.creditCard.create({
              data: {
                userId,
                name: card.name,
                cardNumber,
                limit: card.limit || 0,
                currentBalance: card.currentBalance || 0,
                dueDay: card.dueDay || 10,
                closingDay: card.closingDay || 5,
              },
            });
          } catch (err) {
            console.error('Erro ao importar cartão:', card.name, err);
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
            await tx.transaction.createMany({
              data: batch,
              skipDuplicates: true,
            });
          } catch (err) {
            console.error(`Erro ao importar lote de transações ${i}-${i+100}:`, err);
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
      
      console.log('Importação concluída com sucesso!');
    }, {
      maxWait: 60000, // 60 segundos
      timeout: 60000, // 60 segundos
    });

    return NextResponse.json({
      success: true,
      message: 'Dados importados com sucesso!',
    });
  } catch (error) {
    console.error('Erro ao importar dados:', error);
    return NextResponse.json(
      { error: 'Erro ao importar dados', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
