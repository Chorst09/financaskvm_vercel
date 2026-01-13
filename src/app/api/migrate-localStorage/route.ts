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

    let migratedCount = 0;
    const results = {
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

    // Migrar veículos
    if (data.financasZenVehicles && Array.isArray(data.financasZenVehicles)) {
      console.log(`🚗 Migrando ${data.financasZenVehicles.length} veículos...`);
      
      for (const vehicle of data.financasZenVehicles) {
        try {
          // Verificar se já existe
          const existing = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              licensePlate: vehicle.licensePlate || vehicle.plate
            }
          });

          if (!existing) {
            await prisma.vehicle.create({
              data: {
                id: vehicle.id,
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
            results.vehicles++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name}: ${error.message}`);
        }
      }
    }

    // Migrar previsões
    if (data.financasZenForecastItems && Array.isArray(data.financasZenForecastItems)) {
      console.log(`🔮 Migrando ${data.financasZenForecastItems.length} previsões...`);
      
      for (const forecast of data.financasZenForecastItems) {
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
                id: forecast.id,
                userId: session.user.id,
                description: forecast.description,
                amount: parseFloat(forecast.amount),
                type: forecast.type,
                category: forecast.category,
                date: new Date(forecast.date),
                creditCardId: forecast.creditCardId,
                explicitBankName: forecast.explicitBankName,
                bankAccountId: forecast.bankAccountId,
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
    if (data.financasZenVehicleExpenses && Array.isArray(data.financasZenVehicleExpenses)) {
      console.log(`⛽ Migrando ${data.financasZenVehicleExpenses.length} despesas de veículos...`);
      
      for (const expense of data.financasZenVehicleExpenses) {
        try {
          // Verificar se o veículo existe
          const vehicle = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              id: expense.vehicleId
            }
          });

          if (vehicle) {
            const existing = await prisma.vehicleExpense.findFirst({
              where: { 
                userId: session.user.id,
                vehicleId: expense.vehicleId,
                description: expense.description,
                amount: parseFloat(expense.amount),
                date: new Date(expense.date)
              }
            });

            if (!existing) {
              await prisma.vehicleExpense.create({
                data: {
                  id: expense.id,
                  userId: session.user.id,
                  vehicleId: expense.vehicleId,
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
    if (data.financasZenScheduledMaintenances && Array.isArray(data.financasZenScheduledMaintenances)) {
      console.log(`🔧 Migrando ${data.financasZenScheduledMaintenances.length} manutenções...`);
      
      for (const maintenance of data.financasZenScheduledMaintenances) {
        try {
          // Verificar se o veículo existe
          const vehicle = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              id: maintenance.vehicleId
            }
          });

          if (vehicle) {
            const existing = await prisma.scheduledMaintenance.findFirst({
              where: { 
                userId: session.user.id,
                vehicleId: maintenance.vehicleId,
                title: maintenance.title,
                date: new Date(maintenance.date)
              }
            });

            if (!existing) {
              await prisma.scheduledMaintenance.create({
                data: {
                  id: maintenance.id,
                  userId: session.user.id,
                  vehicleId: maintenance.vehicleId,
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
    if (data.financasZenFinancialGoals && Array.isArray(data.financasZenFinancialGoals)) {
      console.log(`🎯 Migrando ${data.financasZenFinancialGoals.length} metas financeiras...`);
      
      for (const goal of data.financasZenFinancialGoals) {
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
                id: goal.id,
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
    if (data.financasZenRenovations && Array.isArray(data.financasZenRenovations)) {
      console.log(`🏠 Migrando ${data.financasZenRenovations.length} reformas...`);
      
      for (const renovation of data.financasZenRenovations) {
        try {
          const existing = await prisma.renovation.findFirst({
            where: { 
              userId: session.user.id,
              name: renovation.name
            }
          });

          if (!existing) {
            await prisma.renovation.create({
              data: {
                id: renovation.id,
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
            results.renovations++;
            migratedCount++;
          }
        } catch (error) {
          console.error('❌ Erro ao migrar reforma:', error);
          results.errors.push(`Reforma ${renovation.name}: ${error.message}`);
        }
      }
    }

    // Migrar investimentos
    if (data.financasZenInvestments && Array.isArray(data.financasZenInvestments)) {
      console.log(`💰 Migrando ${data.financasZenInvestments.length} investimentos...`);
      
      for (const investment of data.financasZenInvestments) {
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
                id: investment.id,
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
    if (data.financasZenTravelEvents && Array.isArray(data.financasZenTravelEvents)) {
      console.log(`✈️ Migrando ${data.financasZenTravelEvents.length} eventos de viagem...`);
      
      for (const travel of data.financasZenTravelEvents) {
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
                id: travel.id,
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
    if (data.financasZenSuppliers && Array.isArray(data.financasZenSuppliers)) {
      console.log(`🏪 Migrando ${data.financasZenSuppliers.length} fornecedores...`);
      
      for (const supplier of data.financasZenSuppliers) {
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
                id: supplier.id,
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
    if (data.financasZenMaterials && Array.isArray(data.financasZenMaterials)) {
      console.log(`🧱 Migrando ${data.financasZenMaterials.length} materiais...`);
      
      for (const material of data.financasZenMaterials) {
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
                id: material.id,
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
    if (data.financasZenSimulatedRoutes && Array.isArray(data.financasZenSimulatedRoutes)) {
      console.log(`🗺️ Migrando ${data.financasZenSimulatedRoutes.length} rotas simuladas...`);
      
      for (const route of data.financasZenSimulatedRoutes) {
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
                id: route.id,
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
    if (data.financasZenRenovationExpenses && Array.isArray(data.financasZenRenovationExpenses)) {
      console.log(`🏗️ Migrando ${data.financasZenRenovationExpenses.length} despesas de renovação...`);
      
      for (const expense of data.financasZenRenovationExpenses) {
        try {
          // Verificar se a renovação existe
          const renovation = await prisma.renovation.findFirst({
            where: { 
              userId: session.user.id,
              id: expense.renovationId
            }
          });

          if (renovation) {
            const existing = await prisma.renovationExpense.findFirst({
              where: { 
                userId: session.user.id,
                renovationId: expense.renovationId,
                description: expense.description,
                amount: parseFloat(expense.amount),
                date: new Date(expense.date)
              }
            });

            if (!existing) {
              await prisma.renovationExpense.create({
                data: {
                  id: expense.id,
                  userId: session.user.id,
                  renovationId: expense.renovationId,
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