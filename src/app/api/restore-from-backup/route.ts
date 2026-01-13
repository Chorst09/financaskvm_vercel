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
      for (const account of backupData.bankAccounts) {
        try {
          await prisma.bankAccount.upsert({
            where: { 
              id: account.id || `backup-${Date.now()}-${Math.random()}`
            },
            update: {
              name: account.bankName,
              accountType: account.accountType || 'corrente',
              balance: account.balance || 0,
              overdraftLimit: account.overdraftLimit || 0,
              userId: userId
            },
            create: {
              id: account.id || undefined,
              name: account.bankName,
              accountType: account.accountType || 'corrente',
              balance: account.balance || 0,
              overdraftLimit: account.overdraftLimit || 0,
              userId: userId
            }
          });
          results.bankAccounts++;
        } catch (error) {
          console.error('Erro ao restaurar conta bancária:', error);
          results.errors.push(`Conta bancária ${account.bankName}: ${error}`);
        }
      }
    }

    // 2. RESTAURAR CARTÕES DE CRÉDITO
    console.log('💳 Restaurando cartões de crédito...');
    if (backupData.creditCards && Array.isArray(backupData.creditCards)) {
      for (const card of backupData.creditCards) {
        try {
          await prisma.creditCard.upsert({
            where: { 
              id: card.id || `backup-${Date.now()}-${Math.random()}`
            },
            update: {
              name: card.bankName,
              brand: card.cardFlag,
              creditLimit: card.creditLimit || 0,
              dueDate: card.dueDateDay || 1,
              userId: userId
            },
            create: {
              id: card.id || undefined,
              name: card.bankName,
              brand: card.cardFlag,
              creditLimit: card.creditLimit || 0,
              dueDate: card.dueDateDay || 1,
              userId: userId
            }
          });
          results.creditCards++;
        } catch (error) {
          console.error('Erro ao restaurar cartão:', error);
          results.errors.push(`Cartão ${card.bankName}: ${error}`);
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
          await prisma.vehicle.upsert({
            where: { 
              id: vehicle.id || `backup-${Date.now()}-${Math.random()}`
            },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.plate,
              color: vehicle.color,
              userId: userId
            },
            create: {
              id: vehicle.id || undefined,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.plate,
              color: vehicle.color,
              userId: userId
            }
          });
          results.vehicles++;
        } catch (error) {
          console.error('Erro ao restaurar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name}: ${error}`);
        }
      }
    }

    // 5. RESTAURAR TRANSAÇÕES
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

          await prisma.transaction.upsert({
            where: { 
              id: transaction.id || `backup-${Date.now()}-${Math.random()}`
            },
            update: {
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status === 'paid' ? 'completed' : 'pending',
              categoryId: categoryId,
              bankAccountId: transaction.bankAccountId,
              userId: userId
            },
            create: {
              id: transaction.id || undefined,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status === 'paid' ? 'completed' : 'pending',
              categoryId: categoryId,
              bankAccountId: transaction.bankAccountId,
              userId: userId
            }
          });
          results.transactions++;
        } catch (error) {
          console.error('Erro ao restaurar transação:', error);
          results.errors.push(`Transação ${transaction.description}: ${error}`);
        }
      }
    }

    console.log('✅ [RESTORE-BACKUP] Restauração concluída:', results);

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