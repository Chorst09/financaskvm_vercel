import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { data } = await request.json();
    
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    // Extrair os dados reais do localStorage
    const extractedData: any = {};
    Object.keys(data).forEach(key => {
      if (data[key]?.exists && data[key]?.data) {
        extractedData[key] = data[key].data;
      }
    });

    // Também processar dados que vêm diretamente (sem estrutura de debug)
    Object.keys(data).forEach(key => {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        // Normalizar chaves antigas para o formato padrão
        let normalizedKey = key;
        if (key.startsWith('financasEmMaos')) {
          normalizedKey = key.replace('financasEmMaos', 'financasZen');
        } else if (!key.startsWith('financasZen')) {
          normalizedKey = `financasZen${key.charAt(0).toUpperCase() + key.slice(1)}`;
        }
        
        extractedData[normalizedKey] = data[key];
      }
    });

    // Store ID mappings for foreign key relationships
    const idMappings = {
      bankAccounts: new Map(),
      creditCards: new Map(),
      categories: new Map(),
      vehicles: new Map(),
      renovations: new Map()
    };
    let migratedCount = 0;
    const results = {
      transactions: 0,
      bankAccounts: 0,
      creditCards: 0,
      categories: 0,
      vehicles: 0,
      forecastItems: 0,
      vehicleExpenses: 0,
      scheduledMaintenances: 0,
      financialGoals: 0,
      renovations: 0,
      investments: 0,
      travelEvents: 0,
      suppliers: 0,
      materials: 0,
      simulatedRoutes: 0,
      renovationExpenses: 0,
      errors: [] as string[]
    };

    // Migrar transações
    if (extractedData.financasZenTransactions && Array.isArray(extractedData.financasZenTransactions)) {
      console.log(`💰 Migrando ${extractedData.financasZenTransactions.length} transações...`);
      
      for (const transaction of extractedData.financasZenTransactions) {
        try {
          const existing = await prisma.transaction.findFirst({
            where: { 
              userId: session.user.id,
              description: transaction.description,
              amount: parseFloat(transaction.amount),
              date: new Date(transaction.date)
            }
          });

          if (!existing) {
            await prisma.transaction.create({
              data: {
                userId: session.user.id,
                description: transaction.description,
                amount: parseFloat(transaction.amount),
                type: transaction.type,
                date: new Date(transaction.date),
                status: transaction.status || 'completed',
                categoryId: transaction.categoryId && idMappings.categories.has(transaction.categoryId) 
                  ? idMappings.categories.get(transaction.categoryId) 
                  : null,
                bankAccountId: transaction.bankAccountId && idMappings.bankAccounts.has(transaction.bankAccountId)
                  ? idMappings.bankAccounts.get(transaction.bankAccountId)
                  : null,
                creditCardId: transaction.creditCardId && idMappings.creditCards.has(transaction.creditCardId)
                  ? idMappings.creditCards.get(transaction.creditCardId)
                  : null
              }
            });
            results.transactions++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar transação:', error);
          results.errors.push(`Transação ${transaction.description}: ${error.message}`);
        }
      }
    }

    // Migrar contas bancárias
    if (extractedData.financasZenBankAccounts && Array.isArray(extractedData.financasZenBankAccounts)) {
      console.log(`🏦 Migrando ${extractedData.financasZenBankAccounts.length} contas bancárias...`);
      
      for (const account of extractedData.financasZenBankAccounts) {
        try {
          const existing = await prisma.bankAccount.findFirst({
            where: { 
              userId: session.user.id,
              accountNumber: account.accountNumber || account.number
            }
          });

          if (!existing) {
            const newAccount = await prisma.bankAccount.create({
              data: {
                userId: session.user.id,
                name: account.name,
                accountNumber: account.accountNumber || account.number || 'CONTA-MIGRADA',
                agency: account.agency,
                balance: parseFloat(account.balance) || 0,
                accountLimit: account.accountLimit ? parseFloat(account.accountLimit) : null,
                accountType: account.accountType || account.type || 'corrente',
                logoKey: account.logoKey,
                photoUrl: account.photoUrl
              }
            });
            idMappings.bankAccounts.set(account.id, newAccount.id);
            results.bankAccounts++;
            migratedCount++;
          } else {
            idMappings.bankAccounts.set(account.id, existing.id);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar conta bancária:', error);
          results.errors.push(`Conta ${account.name}: ${error.message}`);
        }
      }
    }

    // Migrar cartões de crédito
    if (extractedData.financasZenCreditCards && Array.isArray(extractedData.financasZenCreditCards)) {
      console.log(`💳 Migrando ${extractedData.financasZenCreditCards.length} cartões de crédito...`);
      
      for (const card of extractedData.financasZenCreditCards) {
        try {
          const existing = await prisma.creditCard.findFirst({
            where: { 
              userId: session.user.id,
              cardNumber: card.cardNumber || card.number || card.name
            }
          });

          if (!existing) {
            const newCard = await prisma.creditCard.create({
              data: {
                userId: session.user.id,
                name: card.name || card.bankName || 'Cartão Migrado',
                cardNumber: card.cardNumber || card.number || card.name || 'XXXX',
                limit: parseFloat(card.limit || card.creditLimit) || 0,
                currentBalance: parseFloat(card.currentBalance) || 0,
                dueDay: parseInt(card.dueDay || card.dueDateDay) || 10,
                closingDay: parseInt(card.closingDay || card.dueDateDay) || 5,
                logoKey: card.logoKey,
                photoUrl: card.photoUrl
              }
            });
            idMappings.creditCards.set(card.id, newCard.id);
            results.creditCards++;
            migratedCount++;
          } else {
            idMappings.creditCards.set(card.id, existing.id);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar cartão de crédito:', error);
          results.errors.push(`Cartão ${card.name}: ${error.message}`);
        }
      }
    }

    // Migrar categorias
    if (extractedData.financasZenCategories && Array.isArray(extractedData.financasZenCategories)) {
      console.log(`📂 Migrando ${extractedData.financasZenCategories.length} categorias...`);
      
      for (const category of extractedData.financasZenCategories) {
        try {
          const existing = await prisma.category.findFirst({
            where: { 
              userId: session.user.id,
              name: category.name
            }
          });

          if (!existing) {
            const newCategory = await prisma.category.create({
              data: {
                userId: session.user.id,
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle'
              }
            });
            idMappings.categories.set(category.id, newCategory.id);
            results.categories++;
            migratedCount++;
          } else {
            idMappings.categories.set(category.id, existing.id);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar categoria:', error);
          results.errors.push(`Categoria ${category.name}: ${error.message}`);
        }
      }
    }

    // Migrar veículos
    if (extractedData.financasZenVehicles && Array.isArray(extractedData.financasZenVehicles)) {
      console.log(`🚗 Migrando ${extractedData.financasZenVehicles.length} veículos...`);
      
      for (const vehicle of extractedData.financasZenVehicles) {
        try {
          // Verificar se já existe
          const existing = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              licensePlate: vehicle.licensePlate || vehicle.plate
            }
          });

          if (!existing) {
            const newVehicle = await prisma.vehicle.create({
              data: {
                userId: session.user.id,
                name: vehicle.name,
                brand: vehicle.brand,
                model: vehicle.model,
                year: parseInt(vehicle.year) || 2020,
                licensePlate: vehicle.licensePlate || vehicle.plate || 'SEM-PLACA',
                plate: vehicle.plate,
                color: vehicle.color,
                purchaseOdometer: vehicle.purchaseOdometer ? parseInt(vehicle.purchaseOdometer) : null,
                photoUrl: vehicle.photoUrl,
                logoKey: vehicle.logoKey
              }
            });
            idMappings.vehicles.set(vehicle.id, newVehicle.id);
            results.vehicles++;
            migratedCount++;
          } else {
            idMappings.vehicles.set(vehicle.id, existing.id);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name}: ${error.message}`);
        }
      }
    }

    // Migrar previsões
    if (extractedData.financasZenForecastItems && Array.isArray(extractedData.financasZenForecastItems)) {
      console.log(`🔮 Migrando ${extractedData.financasZenForecastItems.length} previsões...`);
      
      for (const forecast of extractedData.financasZenForecastItems) {
        try {
          // Verificar se já existe
          const existing = await prisma.forecastItem.findFirst({
            where: { 
              userId: session.user.id,
              description: forecast.description,
              amount: parseFloat(forecast.amount),
              date: new Date(forecast.date)
            }
          });

          if (!existing) {
            await prisma.forecastItem.create({
              data: {
                userId: session.user.id,
                description: forecast.description,
                amount: parseFloat(forecast.amount),
                type: forecast.type,
                category: forecast.category,
                date: new Date(forecast.date),
                creditCardId: forecast.creditCardId && idMappings.creditCards.has(forecast.creditCardId)
                  ? idMappings.creditCards.get(forecast.creditCardId)
                  : null,
                explicitBankName: forecast.explicitBankName,
                bankAccountId: forecast.bankAccountId && idMappings.bankAccounts.has(forecast.bankAccountId)
                  ? idMappings.bankAccounts.get(forecast.bankAccountId)
                  : null,
                isFixed: forecast.isFixed || false,
                installmentId: forecast.installmentId,
                currentInstallment: forecast.currentInstallment ? parseInt(forecast.currentInstallment) : null,
                totalInstallments: forecast.totalInstallments ? parseInt(forecast.totalInstallments) : null
              }
            });
            results.forecastItems++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar previsão:', error);
          results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
        }
      }
    }

    // Migrar despesas de veículos
    if (extractedData.financasZenVehicleExpenses && Array.isArray(extractedData.financasZenVehicleExpenses)) {
      console.log(`⛽ Migrando ${extractedData.financasZenVehicleExpenses.length} despesas de veículos...`);
      
      for (const expense of extractedData.financasZenVehicleExpenses) {
        try {
          // Use mapped vehicle ID if available
          const vehicleId = idMappings.vehicles.has(expense.vehicleId) 
            ? idMappings.vehicles.get(expense.vehicleId)
            : expense.vehicleId;

          // Verificar se o veículo existe
          const vehicle = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              id: vehicleId
            }
          });

          if (vehicle) {
            const existing = await prisma.vehicleExpense.findFirst({
              where: { 
                userId: session.user.id,
                vehicleId: vehicleId,
                description: expense.description,
                amount: parseFloat(expense.amount),
                date: new Date(expense.date)
              }
            });

            if (!existing) {
              await prisma.vehicleExpense.create({
                data: {
                  userId: session.user.id,
                  vehicleId: vehicleId,
                  description: expense.description,
                  amount: parseFloat(expense.amount),
                  type: expense.expenseType || expense.type || 'other',
                  date: new Date(expense.date),
                  odometer: expense.odometer ? parseInt(expense.odometer) : null,
                  fuelType: expense.fuelType,
                  quantity: expense.liters || expense.quantity ? parseFloat(expense.liters || expense.quantity) : null,
                  pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null
                }
              });
              results.vehicleExpenses++;
              migratedCount++;
            }
          }
        } catch (error) {
          console.error('❌ Erro ao migrar despesa de veículo:', error);
          results.errors.push(`Despesa ${expense.description}: ${error.message}`);
        }
      }
    }

    // Migrar manutenções agendadas
    if (extractedData.financasZenScheduledMaintenances && Array.isArray(extractedData.financasZenScheduledMaintenances)) {
      console.log(`🔧 Migrando ${extractedData.financasZenScheduledMaintenances.length} manutenções...`);
      
      for (const maintenance of extractedData.financasZenScheduledMaintenances) {
        try {
          // Use mapped vehicle ID if available
          const vehicleId = idMappings.vehicles.has(maintenance.vehicleId) 
            ? idMappings.vehicles.get(maintenance.vehicleId)
            : maintenance.vehicleId;

          // Verificar se o veículo existe
          const vehicle = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              id: vehicleId
            }
          });

          if (vehicle) {
            const existing = await prisma.scheduledMaintenance.findFirst({
              where: { 
                userId: session.user.id,
                vehicleId: vehicleId,
                title: maintenance.title,
                date: new Date(maintenance.date)
              }
            });

            if (!existing) {
              await prisma.scheduledMaintenance.create({
                data: {
                  userId: session.user.id,
                  vehicleId: vehicleId,
                  title: maintenance.title,
                  description: maintenance.description,
                  date: new Date(maintenance.date),
                  type: maintenance.type || 'maintenance',
                  isCompleted: maintenance.isCompleted || false
                }
              });
              results.scheduledMaintenances++;
              migratedCount++;
            }
          }
        } catch (error) {
          console.error('❌ Erro ao migrar manutenção:', error);
          results.errors.push(`Manutenção ${maintenance.title}: ${error.message}`);
        }
      }
    }

    // Migrar metas financeiras
    if (extractedData.financasZenFinancialGoals && Array.isArray(extractedData.financasZenFinancialGoals)) {
      console.log(`🎯 Migrando ${extractedData.financasZenFinancialGoals.length} metas financeiras...`);
      
      for (const goal of extractedData.financasZenFinancialGoals) {
        try {
          const existing = await prisma.financialGoal.findFirst({
            where: { 
              userId: session.user.id,
              name: goal.name,
              targetAmount: parseFloat(goal.targetAmount)
            }
          });

          if (!existing) {
            await prisma.financialGoal.create({
              data: {
                userId: session.user.id,
                name: goal.name,
                targetAmount: parseFloat(goal.targetAmount),
                currentAmount: parseFloat(goal.currentAmount) || 0,
                deadline: new Date(goal.endDate || goal.deadline),
                category: goal.category
              }
            });
            results.financialGoals++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar meta financeira:', error);
          results.errors.push(`Meta ${goal.name}: ${error.message}`);
        }
      }
    }

    // Migrar reformas
    if (extractedData.financasZenRenovations && Array.isArray(extractedData.financasZenRenovations)) {
      console.log(`🏠 Migrando ${extractedData.financasZenRenovations.length} reformas...`);
      
      for (const renovation of extractedData.financasZenRenovations) {
        try {
          const existing = await prisma.renovation.findFirst({
            where: { 
              userId: session.user.id,
              name: renovation.name
            }
          });

          if (!existing) {
            const newRenovation = await prisma.renovation.create({
              data: {
                userId: session.user.id,
                name: renovation.name,
                description: renovation.description,
                budget: parseFloat(renovation.totalBudget || renovation.budget),
                spent: parseFloat(renovation.spent) || 0,
                status: renovation.status || 'planning',
                startDate: renovation.startDate ? new Date(renovation.startDate) : null,
                endDate: renovation.endDate ? new Date(renovation.endDate) : null
              }
            });
            idMappings.renovations.set(renovation.id, newRenovation.id);
            results.renovations++;
            migratedCount++;
          } else {
            idMappings.renovations.set(renovation.id, existing.id);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar reforma:', error);
          results.errors.push(`Reforma ${renovation.name}: ${error.message}`);
        }
      }
    }

    // Migrar investimentos
    if (extractedData.financasZenInvestments && Array.isArray(extractedData.financasZenInvestments)) {
      console.log(`💰 Migrando ${extractedData.financasZenInvestments.length} investimentos...`);
      
      for (const investment of extractedData.financasZenInvestments) {
        try {
          const existing = await prisma.investment.findFirst({
            where: { 
              userId: session.user.id,
              name: investment.name,
              type: investment.type
            }
          });

          if (!existing) {
            await prisma.investment.create({
              data: {
                userId: session.user.id,
                name: investment.name,
                type: investment.type,
                initialAmount: parseFloat(investment.initialAmount),
                currentAmount: parseFloat(investment.currentAmount),
                purchaseDate: new Date(investment.purchaseDate)
              }
            });
            results.investments++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar investimento:', error);
          results.errors.push(`Investimento ${investment.name}: ${error.message}`);
        }
      }
    }

    // Migrar eventos de viagem
    if (extractedData.financasZenTravelEvents && Array.isArray(extractedData.financasZenTravelEvents)) {
      console.log(`✈️ Migrando ${extractedData.financasZenTravelEvents.length} eventos de viagem...`);
      
      for (const travel of extractedData.financasZenTravelEvents) {
        try {
          const existing = await prisma.travel.findFirst({
            where: { 
              userId: session.user.id,
              name: travel.name,
              destination: travel.destination
            }
          });

          if (!existing) {
            await prisma.travel.create({
              data: {
                userId: session.user.id,
                name: travel.name,
                destination: travel.destination,
                budget: parseFloat(travel.budget),
                spent: parseFloat(travel.spent) || 0,
                startDate: new Date(travel.startDate),
                endDate: new Date(travel.endDate)
              }
            });
            results.travelEvents++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar evento de viagem:', error);
          results.errors.push(`Viagem ${travel.name}: ${error.message}`);
        }
      }
    }

    // Migrar fornecedores
    if (extractedData.financasZenSuppliers && Array.isArray(extractedData.financasZenSuppliers)) {
      console.log(`🏪 Migrando ${extractedData.financasZenSuppliers.length} fornecedores...`);
      
      for (const supplier of extractedData.financasZenSuppliers) {
        try {
          const existing = await prisma.supplier.findFirst({
            where: { 
              userId: session.user.id,
              name: supplier.name
            }
          });

          if (!existing) {
            await prisma.supplier.create({
              data: {
                userId: session.user.id,
                name: supplier.name,
                contact: supplier.contact,
                phone: supplier.phone,
                email: supplier.email,
                address: supplier.address,
                category: supplier.category,
                notes: supplier.notes
              }
            });
            results.suppliers++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar fornecedor:', error);
          results.errors.push(`Fornecedor ${supplier.name}: ${error.message}`);
        }
      }
    }

    // Migrar materiais
    if (extractedData.financasZenMaterials && Array.isArray(extractedData.financasZenMaterials)) {
      console.log(`🧱 Migrando ${extractedData.financasZenMaterials.length} materiais...`);
      
      for (const material of extractedData.financasZenMaterials) {
        try {
          const existing = await prisma.material.findFirst({
            where: { 
              userId: session.user.id,
              name: material.name
            }
          });

          if (!existing) {
            await prisma.material.create({
              data: {
                userId: session.user.id,
                name: material.name,
                category: material.category,
                unit: material.unit,
                unitPrice: material.unitPrice ? parseFloat(material.unitPrice) : null,
                supplier: material.supplier,
                description: material.description
              }
            });
            results.materials++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar material:', error);
          results.errors.push(`Material ${material.name}: ${error.message}`);
        }
      }
    }

    // Migrar rotas simuladas
    if (extractedData.financasZenSimulatedRoutes && Array.isArray(extractedData.financasZenSimulatedRoutes)) {
      console.log(`🗺️ Migrando ${extractedData.financasZenSimulatedRoutes.length} rotas simuladas...`);
      
      for (const route of extractedData.financasZenSimulatedRoutes) {
        try {
          const existing = await prisma.simulatedRoute.findFirst({
            where: { 
              userId: session.user.id,
              name: route.name,
              origin: route.origin,
              destination: route.destination
            }
          });

          if (!existing) {
            await prisma.simulatedRoute.create({
              data: {
                userId: session.user.id,
                name: route.name,
                origin: route.origin,
                destination: route.destination,
                distance: route.distance ? parseFloat(route.distance) : null,
                estimatedTime: route.estimatedTime ? parseInt(route.estimatedTime) : null,
                fuelCost: route.fuelCost ? parseFloat(route.fuelCost) : null,
                tollCost: route.tollCost ? parseFloat(route.tollCost) : null,
                totalCost: route.totalCost ? parseFloat(route.totalCost) : null,
                notes: route.notes
              }
            });
            results.simulatedRoutes++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar rota simulada:', error);
          results.errors.push(`Rota ${route.name}: ${error.message}`);
        }
      }
    }

    // Migrar despesas de renovação
    if (extractedData.financasZenRenovationExpenses && Array.isArray(extractedData.financasZenRenovationExpenses)) {
      console.log(`🏗️ Migrando ${extractedData.financasZenRenovationExpenses.length} despesas de renovação...`);
      
      for (const expense of extractedData.financasZenRenovationExpenses) {
        try {
          // Use mapped renovation ID if available
          const renovationId = idMappings.renovations.has(expense.renovationId) 
            ? idMappings.renovations.get(expense.renovationId)
            : expense.renovationId;

          // Verificar se a renovação existe
          const renovation = await prisma.renovation.findFirst({
            where: { 
              userId: session.user.id,
              id: renovationId
            }
          });

          if (renovation) {
            const existing = await prisma.renovationExpense.findFirst({
              where: { 
                userId: session.user.id,
                renovationId: renovationId,
                description: expense.description,
                amount: parseFloat(expense.amount),
                date: new Date(expense.date)
              }
            });

            if (!existing) {
              await prisma.renovationExpense.create({
                data: {
                  userId: session.user.id,
                  renovationId: renovationId,
                  description: expense.description,
                  amount: parseFloat(expense.amount),
                  category: expense.category,
                  date: new Date(expense.date),
                  supplier: expense.supplier,
                  notes: expense.notes
                }
              });
              results.renovationExpenses++;
              migratedCount++;
            }
          }
        } catch (error) {
          console.error('❌ Erro ao migrar despesa de renovação:', error);
          results.errors.push(`Despesa ${expense.description}: ${error.message}`);
        }
      }
    }

    console.log(`🎉 Migração concluída: ${migratedCount} itens`);

    return NextResponse.json({
      success: true,
      migratedCount,
      results,
      message: `Migração concluída! ${migratedCount} itens migrados com sucesso.`
    });

  } catch (error) {
    console.error('❌ Erro na migração:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    }, { status: 500 });
  }
}