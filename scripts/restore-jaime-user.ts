import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function restoreJaimeUser() {
  try {
    console.log('🔄 Restaurando dados do usuário Jaime...\n');
    
    // Ler o backup de 20 de janeiro
    const backupPath = path.join(process.cwd(), 'public/Backup/backup-full-2026-01-20T13-39-14.json');
    
    if (!fs.existsSync(backupPath)) {
      console.error('❌ Arquivo de backup não encontrado:', backupPath);
      return;
    }
    
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    // Encontrar o usuário Jaime
    const jaimeUser = backupData.users?.find((u: any) => 
      u.email === 'jaime.grauso@outlook.com'
    );
    
    if (!jaimeUser) {
      console.error('❌ Usuário Jaime não encontrado no backup');
      return;
    }
    
    console.log('✅ Usuário encontrado:', jaimeUser.name, '(' + jaimeUser.email + ')');
    console.log('   ID original:', jaimeUser.id);
    
    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: jaimeUser.email }
    });
    
    let userId: string;
    
    if (existingUser) {
      console.log('⚠️  Usuário já existe no banco. Atualizando...');
      userId = existingUser.id;
      
      // Atualizar dados do usuário
      await prisma.user.update({
        where: { id: userId },
        data: {
          name: jaimeUser.name,
          password: jaimeUser.password,
          role: jaimeUser.role || 'user',
          status: jaimeUser.status || 'active',
          licenseStatus: jaimeUser.licenseStatus || 'active',
          emailVerified: jaimeUser.emailVerified ? new Date(jaimeUser.emailVerified) : null,
        }
      });
    } else {
      console.log('➕ Criando novo usuário...');
      
      // Criar novo usuário
      const newUser = await prisma.user.create({
        data: {
          email: jaimeUser.email,
          name: jaimeUser.name,
          password: jaimeUser.password,
          role: jaimeUser.role || 'user',
          status: jaimeUser.status || 'active',
          licenseStatus: jaimeUser.licenseStatus || 'active',
          emailVerified: jaimeUser.emailVerified ? new Date(jaimeUser.emailVerified) : null,
        }
      });
      
      userId = newUser.id;
    }
    
    console.log('✅ Usuário processado. ID:', userId);
    console.log('\n🗑️  Limpando dados antigos do Jaime...\n');
    
    // Limpar dados antigos do usuário
    await prisma.$transaction([
      prisma.renovationExpense.deleteMany({ where: { userId } }),
      prisma.vehicleExpense.deleteMany({ where: { userId } }),
      prisma.scheduledMaintenance.deleteMany({ where: { userId } }),
      prisma.transaction.deleteMany({ where: { userId } }),
      prisma.forecastItem.deleteMany({ where: { userId } }),
      prisma.renovation.deleteMany({ where: { userId } }),
      prisma.travel.deleteMany({ where: { userId } }),
      prisma.simulatedRoute.deleteMany({ where: { userId } }),
      prisma.material.deleteMany({ where: { userId } }),
      prisma.supplier.deleteMany({ where: { userId } }),
      prisma.financialGoal.deleteMany({ where: { userId } }),
      prisma.investment.deleteMany({ where: { userId } }),
      prisma.vehicle.deleteMany({ where: { userId } }),
      prisma.creditCard.deleteMany({ where: { userId } }),
      prisma.bankAccount.deleteMany({ where: { userId } }),
      prisma.category.deleteMany({ where: { userId } }),
    ]);
    
    console.log('✅ Dados antigos removidos\n');
    console.log('📥 Importando dados do backup...\n');
    
    const stats = {
      bankAccounts: 0,
      creditCards: 0,
      vehicles: 0,
      vehicleExpenses: 0,
      transactions: 0,
      forecastItems: 0,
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
    
    // Importar categorias
    if (backupData.categories) {
      for (const category of backupData.categories) {
        if (category.userId === jaimeUser.id) {
          try {
            await prisma.category.create({
              data: {
                userId,
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle',
                createdAt: new Date(category.createdAt || new Date()),
                updatedAt: new Date(category.updatedAt || new Date())
              }
            });
            stats.categories++;
          } catch (error) {
            console.error('Erro ao importar categoria:', category.name, error);
          }
        }
      }
    }
    
    // Importar contas bancárias
    if (backupData.bankAccounts) {
      for (const account of backupData.bankAccounts) {
        if (account.userId === jaimeUser.id) {
          try {
            await prisma.bankAccount.create({
              data: {
                userId,
                name: account.name,
                accountNumber: account.accountNumber,
                agency: account.agency,
                balance: account.balance || 0,
                accountLimit: account.accountLimit,
                accountType: account.accountType,
                logoKey: account.logoKey,
                photoUrl: account.photoUrl,
                createdAt: new Date(account.createdAt || new Date()),
                updatedAt: new Date(account.updatedAt || new Date())
              }
            });
            stats.bankAccounts++;
          } catch (error) {
            console.error('Erro ao importar conta bancária:', account.name, error);
          }
        }
      }
    }
    
    // Importar cartões de crédito
    if (backupData.creditCards) {
      for (const card of backupData.creditCards) {
        if (card.userId === jaimeUser.id) {
          try {
            await prisma.creditCard.create({
              data: {
                userId,
                name: card.name,
                cardNumber: card.cardNumber,
                limit: card.limit || 0,
                currentBalance: card.currentBalance || 0,
                dueDay: card.dueDay,
                closingDay: card.closingDay,
                logoKey: card.logoKey,
                photoUrl: card.photoUrl,
                createdAt: new Date(card.createdAt || new Date()),
                updatedAt: new Date(card.updatedAt || new Date())
              }
            });
            stats.creditCards++;
          } catch (error) {
            console.error('Erro ao importar cartão de crédito:', card.name, error);
          }
        }
      }
    }
    
    // Importar veículos
    if (backupData.vehicles) {
      for (const vehicle of backupData.vehicles) {
        if (vehicle.userId === jaimeUser.id) {
          try {
            await prisma.vehicle.create({
              data: {
                userId,
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: vehicle.year,
                licensePlate: vehicle.licensePlate,
                plate: vehicle.plate,
                color: vehicle.color,
                purchaseOdometer: vehicle.purchaseOdometer,
                photoUrl: vehicle.photoUrl,
                logoKey: vehicle.logoKey,
                createdAt: new Date(vehicle.createdAt || new Date()),
                updatedAt: new Date(vehicle.updatedAt || new Date())
              }
            });
            stats.vehicles++;
          } catch (error) {
            console.error('Erro ao importar veículo:', vehicle.name, error);
          }
        }
      }
    }
    
    // Importar investimentos
    if (backupData.investments) {
      for (const investment of backupData.investments) {
        if (investment.userId === jaimeUser.id) {
          try {
            await prisma.investment.create({
              data: {
                userId,
                name: investment.name,
                type: investment.type,
                initialAmount: investment.initialAmount,
                currentAmount: investment.currentAmount,
                purchaseDate: new Date(investment.purchaseDate),
                createdAt: new Date(investment.createdAt || new Date()),
                updatedAt: new Date(investment.updatedAt || new Date())
              }
            });
            stats.investments++;
          } catch (error) {
            console.error('Erro ao importar investimento:', investment.name, error);
          }
        }
      }
    }
    
    // Importar metas financeiras
    if (backupData.financialGoals) {
      for (const goal of backupData.financialGoals) {
        if (goal.userId === jaimeUser.id) {
          try {
            await prisma.financialGoal.create({
              data: {
                userId,
                name: goal.name,
                targetAmount: goal.targetAmount,
                currentAmount: goal.currentAmount || 0,
                startDate: goal.startDate ? new Date(goal.startDate) : new Date(),
                deadline: new Date(goal.deadline),
                category: goal.category,
                createdAt: new Date(goal.createdAt || new Date()),
                updatedAt: new Date(goal.updatedAt || new Date())
              }
            });
            stats.financialGoals++;
          } catch (error) {
            console.error('Erro ao importar meta financeira:', goal.name, error);
          }
        }
      }
    }
    
    // Importar transações
    if (backupData.transactions) {
      for (const transaction of backupData.transactions) {
        if (transaction.userId === jaimeUser.id) {
          try {
            await prisma.transaction.create({
              data: {
                userId,
                description: transaction.description,
                amount: transaction.amount,
                type: transaction.type,
                date: new Date(transaction.date),
                status: transaction.status || 'completed',
                categoryId: transaction.categoryId,
                bankAccountId: transaction.bankAccountId,
                creditCardId: transaction.creditCardId,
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
    }
    
    // Importar previsões
    if (backupData.forecastItems) {
      for (const forecast of backupData.forecastItems) {
        if (forecast.userId === jaimeUser.id) {
          try {
            await prisma.forecastItem.create({
              data: {
                userId,
                description: forecast.description,
                amount: forecast.amount,
                type: forecast.type,
                category: forecast.category,
                date: new Date(forecast.date),
                dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
                creditCardId: forecast.creditCardId,
                explicitBankName: forecast.explicitBankName,
                bankAccountId: forecast.bankAccountId,
                isFixed: forecast.isFixed,
                installmentId: forecast.installmentId,
                currentInstallment: forecast.currentInstallment,
                totalInstallments: forecast.totalInstallments,
                createdAt: new Date(forecast.createdAt || new Date()),
                updatedAt: new Date(forecast.updatedAt || new Date())
              }
            });
            stats.forecastItems++;
          } catch (error) {
            console.error('Erro ao importar previsão:', error);
          }
        }
      }
    }
    
    // Importar despesas de veículos
    if (backupData.vehicleExpenses) {
      for (const expense of backupData.vehicleExpenses) {
        if (expense.userId === jaimeUser.id) {
          try {
            await prisma.vehicleExpense.create({
              data: {
                userId,
                vehicleId: expense.vehicleId,
                description: expense.description,
                amount: expense.amount,
                type: expense.type,
                date: new Date(expense.date),
                odometer: expense.odometer,
                fuelType: expense.fuelType,
                quantity: expense.quantity,
                pricePerLiter: expense.pricePerLiter,
                maintenanceType: expense.maintenanceType,
                station: expense.station,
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
    }
    
    console.log('\n✅ Restauração concluída!\n');
    console.log('📊 Estatísticas:');
    console.log('   Categorias:', stats.categories);
    console.log('   Contas bancárias:', stats.bankAccounts);
    console.log('   Cartões de crédito:', stats.creditCards);
    console.log('   Veículos:', stats.vehicles);
    console.log('   Investimentos:', stats.investments);
    console.log('   Metas financeiras:', stats.financialGoals);
    console.log('   Transações:', stats.transactions);
    console.log('   Previsões:', stats.forecastItems);
    console.log('   Despesas de veículos:', stats.vehicleExpenses);
    
  } catch (error) {
    console.error('❌ Erro na restauração:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreJaimeUser();
