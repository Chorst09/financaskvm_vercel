import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    console.log('🔄 [FORCE-COMPLETE-RESTORATION] Iniciando restauração COMPLETA para:', session.user?.email);

    // PASSO 1: LIMPAR TODOS OS DADOS EXISTENTES DO USUÁRIO
    console.log('🧹 LIMPANDO DADOS EXISTENTES...');
    
    await prisma.$transaction(async (tx) => {
      // Deletar em ordem para respeitar foreign keys
      await tx.transaction.deleteMany({ where: { userId } });
      await tx.forecastItem.deleteMany({ where: { userId } });
      await tx.vehicleExpense.deleteMany({ where: { userId } });
      await tx.scheduledMaintenance.deleteMany({ where: { userId } });
      await tx.renovationExpense.deleteMany({ where: { userId } });
      await tx.material.deleteMany({ where: { userId } });
      await tx.supplier.deleteMany({ where: { userId } });
      await tx.simulatedRoute.deleteMany({ where: { userId } });
      await tx.investment.deleteMany({ where: { userId } });
      await tx.vehicle.deleteMany({ where: { userId } });
      await tx.category.deleteMany({ where: { userId } });
      await tx.creditCard.deleteMany({ where: { userId } });
      await tx.bankAccount.deleteMany({ where: { userId } });
    });

    console.log('✅ Dados existentes limpos');

    // PASSO 2: CARREGAR BACKUP COMPLETO
    const backupPath = path.join(process.cwd(), 'backup.json');
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    const backupData = JSON.parse(backupContent);

    console.log('📦 Backup carregado:', {
      transactions: backupData.transactions?.length || 0,
      bankAccounts: backupData.bankAccounts?.length || 0,
      creditCards: backupData.creditCards?.length || 0,
      forecastItems: backupData.forecastItems?.length || 0,
      vehicles: backupData.vehicles?.length || 0,
      categories: backupData.customCategories?.length || 0
    });

    const results = {
      transactions: 0,
      bankAccounts: 0,
      creditCards: 0,
      forecastItems: 0,
      vehicles: 0,
      categories: 0,
      errors: []
    };

    // PASSO 3: RESTAURAR DADOS EM TRANSAÇÃO ÚNICA
    await prisma.$transaction(async (tx) => {
      
      // 3.1 CONTAS BANCÁRIAS
      console.log('🏦 Restaurando contas bancárias...');
      if (backupData.bankAccounts && Array.isArray(backupData.bankAccounts)) {
        for (const [index, account] of backupData.bankAccounts.entries()) {
          try {
            await tx.bankAccount.create({
              data: {
                id: account.id,
                name: account.bankName || `Conta ${index + 1}`,
                accountNumber: account.accountNumber || `${Date.now()}-${index}`,
                agency: account.agency || '0000',
                balance: parseFloat(account.balance) || 0,
                accountLimit: parseFloat(account.overdraftLimit) || 0,
                accountType: account.accountType === 'checking' ? 'corrente' : 'corrente',
                userId: userId
              }
            });
            results.bankAccounts++;
            console.log(`✅ Conta criada: ${account.bankName}`);
          } catch (error) {
            console.error('Erro ao criar conta:', error);
            results.errors.push(`Conta ${account.bankName}: ${error}`);
          }
        }
      }

      // 3.2 CARTÕES DE CRÉDITO
      console.log('💳 Restaurando cartões de crédito...');
      if (backupData.creditCards && Array.isArray(backupData.creditCards)) {
        for (const [index, card] of backupData.creditCards.entries()) {
          try {
            await tx.creditCard.create({
              data: {
                id: card.id,
                name: card.bankName || `Cartão ${index + 1}`,
                cardNumber: card.cardNumber || `**** **** **** ${String(index).padStart(4, '0')}`,
                limit: parseFloat(card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDateDay) || 1,
                closingDay: Math.max(1, (parseInt(card.dueDateDay) || 1) - 5),
                userId: userId
              }
            });
            results.creditCards++;
            console.log(`✅ Cartão criado: ${card.bankName}`);
          } catch (error) {
            console.error('Erro ao criar cartão:', error);
            results.errors.push(`Cartão ${card.bankName}: ${error}`);
          }
        }
      }

      // 3.3 CATEGORIAS
      console.log('🏷️ Restaurando categorias...');
      if (backupData.customCategories && Array.isArray(backupData.customCategories)) {
        for (const category of backupData.customCategories) {
          try {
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
            results.errors.push(`Categoria ${category.name}: ${error}`);
          }
        }
      }

      // 3.4 VEÍCULOS
      console.log('🚗 Restaurando veículos...');
      if (backupData.vehicles && Array.isArray(backupData.vehicles)) {
        for (const vehicle of backupData.vehicles) {
          try {
            await tx.vehicle.create({
              data: {
                id: vehicle.id,
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: parseInt(vehicle.year) || new Date().getFullYear(),
                licensePlate: vehicle.plate || vehicle.licensePlate,
                color: vehicle.color,
                userId: userId
              }
            });
            results.vehicles++;
            console.log(`✅ Veículo criado: ${vehicle.name}`);
          } catch (error) {
            console.error('Erro ao criar veículo:', error);
            results.errors.push(`Veículo ${vehicle.name}: ${error}`);
          }
        }
      }

      // 3.5 TRANSAÇÕES
      console.log('💰 Restaurando transações...');
      if (backupData.transactions && Array.isArray(backupData.transactions)) {
        for (const transaction of backupData.transactions) {
          try {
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
            console.log(`✅ Transação criada: ${transaction.description}`);
          } catch (error) {
            console.error('Erro ao criar transação:', error);
            results.errors.push(`Transação ${transaction.description}: ${error}`);
          }
        }
      }

      // 3.6 PREVISÕES
      console.log('📊 Restaurando previsões...');
      if (backupData.forecastItems && Array.isArray(backupData.forecastItems)) {
        for (const forecast of backupData.forecastItems) {
          try {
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
            results.errors.push(`Previsão ${forecast.description}: ${error}`);
          }
        }
        console.log(`✅ ${results.forecastItems} previsões criadas`);
      }
    });

    console.log('✅ [FORCE-COMPLETE-RESTORATION] Restauração COMPLETA concluída:', results);

    return NextResponse.json({
      success: true,
      message: 'Restauração completa executada com sucesso',
      results: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ [FORCE-COMPLETE-RESTORATION] Erro:', error);
    return NextResponse.json({
      error: 'Erro interno durante restauração completa',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}