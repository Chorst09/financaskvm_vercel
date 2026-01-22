#!/usr/bin/env npx tsx

/**
 * Script de correção automática gerado pela análise
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function fixProblems() {
  console.log('🔧 Iniciando correções...');

  try {
    // 1. Garantir que o usuário existe
    let user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      console.log('👤 Criando usuário...');
      user = await prisma.user.create({
        data: {
          email: USER_EMAIL,
          name: 'Carlos Horst',
          role: 'admin',
          status: 'active',
          licenseStatus: 'active'
        }
      });
      console.log('✅ Usuário criado');
    }

    // 2. Limpar dados órfãos
    console.log('🧹 Limpando dados órfãos...');
    await prisma.forecastItem.deleteMany({
      where: { userId: { not: user.id } }
    });
    await prisma.vehicleExpense.deleteMany({
      where: { userId: { not: user.id } }
    });
    console.log('✅ Dados órfãos removidos');

    // 3. Importar backup corrigido
    console.log('📥 Importando backup...');
    const backupPath = 'Backup/financas-zen-backup-2026-01-20.json';
    
    if (fs.existsSync(backupPath)) {
      const backupContent = fs.readFileSync(backupPath, 'utf8');
      const backupData = JSON.parse(backupContent);
      
      // Importar veículos
      if (backupData.vehicles) {
        for (const vehicleData of backupData.vehicles) {
          await prisma.vehicle.upsert({
            where: { 
              userId_licensePlate: { 
                userId: user.id, 
                licensePlate: vehicleData.licensePlate || vehicleData.plate || 'SEM-PLACA'
              }
            },
            update: {},
            create: {
              userId: user.id,
              name: vehicleData.name,
              brand: vehicleData.brand,
              model: vehicleData.model,
              year: vehicleData.year,
              licensePlate: vehicleData.licensePlate || vehicleData.plate || 'SEM-PLACA',
              color: vehicleData.color
            }
          });
        }
        console.log(`✅ ${backupData.vehicles.length} veículos importados`);
      }

      // Importar previsões
      if (backupData.forecastItems) {
        for (const forecastData of backupData.forecastItems) {
          await prisma.forecastItem.create({
            data: {
              userId: user.id,
              description: forecastData.description,
              amount: forecastData.amount,
              type: forecastData.type,
              category: forecastData.category,
              date: new Date(forecastData.date),
              dueDate: forecastData.dueDate ? new Date(forecastData.dueDate) : null
            }
          });
        }
        console.log(`✅ ${backupData.forecastItems.length} previsões importadas`);
      }

      console.log('✅ Importação concluída');
    }

    console.log('🎉 Todas as correções aplicadas com sucesso!');

  } catch (error) {
    console.error('❌ Erro nas correções:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  fixProblems();
}
