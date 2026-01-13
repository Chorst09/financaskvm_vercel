import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

// Criar instância do Prisma diretamente
const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 API de migração chamada');
    
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      console.log('❌ Usuário não autenticado');
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    console.log('✅ Usuário autenticado:', session.user.id);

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
      console.log(`🚗 Migrando ${vehicles.length} veículos...`);
      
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
                year: parseInt(vehicle.year) || 2020,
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
            console.log(`✅ Veículo migrado: ${vehicle.name}`);
          } else {
            console.log(`⚠️ Veículo já existe: ${vehicle.name}`);
          }
        } catch (error) {
          console.error('❌ Erro ao migrar veículo:', error);
          results.errors.push(`Veículo ${vehicle.name}: ${error.message}`);
        }
      }
    }

    // Migrar previsões
    if (forecastItems && Array.isArray(forecastItems)) {
      console.log(`🔮 Migrando ${forecastItems.length} previsões...`);
      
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
          console.error('❌ Erro ao migrar previsão:', error);
          results.errors.push(`Previsão ${forecast.description}: ${error.message}`);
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
  } finally {
    await prisma.$disconnect();
  }
}