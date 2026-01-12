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

    const { vehicles, forecastItems, vehicleExpenses, scheduledMaintenances } = await request.json();

    let migratedCount = 0;
    const results = {
      vehicles: 0,
      forecastItems: 0,
      vehicleExpenses: 0,
      scheduledMaintenances: 0,
      errors: []
    };

    // Migrar veículos
    if (vehicles && Array.isArray(vehicles)) {
      for (const vehicle of vehicles) {
        try {
          // Verificar se já existe
          const existing = await prisma.vehicle.findFirst({
            where: { 
              userId: session.user.id,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model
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
                year: parseInt(vehicle.year),
                licensePlate: vehicle.plate || vehicle.licensePlate || 'SEM-PLACA',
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
          console.error('Erro ao migrar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name}: ${error.message}`);
        }
      }
    }

    // Migrar previsões
    if (forecastItems && Array.isArray(forecastItems)) {
      for (const forecast of forecastItems) {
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
          console.error('Erro ao migrar previsão:', error);
          results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
        }
      }
    }

    // Migrar despesas de veículos
    if (vehicleExpenses && Array.isArray(vehicleExpenses)) {
      for (const expense of vehicleExpenses) {
        try {
          // Verificar se já existe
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
                type: expense.type,
                date: new Date(expense.date),
                odometer: expense.odometer ? parseInt(expense.odometer) : null,
                fuelType: expense.fuelType,
                quantity: expense.quantity ? parseFloat(expense.quantity) : null,
                pricePerLiter: expense.pricePerLiter ? parseFloat(expense.pricePerLiter) : null
              }
            });
            results.vehicleExpenses++;
            migratedCount++;
          }
        } catch (error) {
          console.error('Erro ao migrar despesa de veículo:', error);
          results.errors.push(`Despesa ${expense.description}: ${error.message}`);
        }
      }
    }

    // Migrar manutenções agendadas
    if (scheduledMaintenances && Array.isArray(scheduledMaintenances)) {
      for (const maintenance of scheduledMaintenances) {
        try {
          // Verificar se já existe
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
                type: maintenance.type,
                isCompleted: maintenance.isCompleted || false
              }
            });
            results.scheduledMaintenances++;
            migratedCount++;
          }
        } catch (error) {
          console.error('Erro ao migrar manutenção:', error);
          results.errors.push(`Manutenção ${maintenance.title}: ${error.message}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      migratedCount,
      results,
      message: `Migração concluída! ${migratedCount} itens migrados com sucesso.`
    });

  } catch (error) {
    console.error('Erro na migração:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    }, { status: 500 });
  }
}