import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'

const prisma = new PrismaClient()

interface BackupData {
  transactions: any[]
  bankAccounts: any[]
  creditCards: any[]
  forecastItems: any[]
  vehicles: any[]
  vehicleExpenses: any[]
  scheduledMaintenances: any[]
  financialGoals: any[]
  goalContributions: any[]
  customCategories: any[]
}

async function importBackup(filePath: string, userId: string) {
  try {
    console.log('🔄 Iniciando importação...')
    
    // Ler arquivo de backup
    const backupData: BackupData = JSON.parse(
      fs.readFileSync(filePath, 'utf-8')
    )

    // 1. Importar contas bancárias
    console.log('📊 Importando contas bancárias...')
    for (const account of backupData.bankAccounts) {
      await prisma.bankAccount.create({
        data: {
          id: account.id,
          userId,
          name: account.bankName,
          accountNumber: account.id.slice(-4), // Usando últimos 4 dígitos do ID
          accountType: account.accountType,
          balance: account.balance,
        },
      })
    }
    console.log(`✅ ${backupData.bankAccounts.length} contas importadas`)

    // 2. Importar cartões de crédito
    console.log('💳 Importando cartões de crédito...')
    for (const card of backupData.creditCards) {
      await prisma.creditCard.create({
        data: {
          id: card.id,
          userId,
          name: `${card.bankName} ${card.cardFlag}`,
          cardNumber: card.id.slice(-4), // Usando últimos 4 dígitos do ID
          limit: card.creditLimit,
          currentBalance: 0,
          dueDay: card.dueDateDay,
          closingDay: card.dueDateDay - 7 > 0 ? card.dueDateDay - 7 : card.dueDateDay + 23,
        },
      })
    }
    console.log(`✅ ${backupData.creditCards.length} cartões importados`)

    // 3. Importar categorias customizadas
    console.log('🏷️  Importando categorias...')
    for (const category of backupData.customCategories) {
      await prisma.category.create({
        data: {
          id: category.id,
          userId,
          name: category.name,
          type: category.type,
          color: '#3b82f6', // Cor padrão
        },
      })
    }
    console.log(`✅ ${backupData.customCategories.length} categorias importadas`)

    // 4. Importar transações
    console.log('💰 Importando transações...')
    for (const transaction of backupData.transactions) {
      // Buscar ou criar categoria
      let categoryId = null
      if (transaction.category) {
        const category = await prisma.category.findFirst({
          where: {
            userId,
            name: transaction.category,
          },
        })
        
        if (!category) {
          const newCategory = await prisma.category.create({
            data: {
              userId,
              name: transaction.category,
              type: transaction.type,
            },
          })
          categoryId = newCategory.id
        } else {
          categoryId = category.id
        }
      }

      await prisma.transaction.create({
        data: {
          id: transaction.id,
          userId,
          description: transaction.description,
          amount: transaction.amount,
          type: transaction.type,
          categoryId,
          date: new Date(transaction.date),
          bankAccountId: transaction.bankAccountId || null,
          creditCardId: transaction.creditCardId || null,
          status: transaction.status || 'completed',
        },
      })
    }
    console.log(`✅ ${backupData.transactions.length} transações importadas`)

    // 5. Importar itens de previsão (pulando - não existe no schema atual)
    console.log('⏭️  Pulando previsões (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.forecastItems.length} previsões ignoradas`)

    // 6. Importar veículos
    console.log('🚗 Importando veículos...')
    for (const vehicle of backupData.vehicles) {
      await prisma.vehicle.create({
        data: {
          id: vehicle.id,
          userId,
          name: vehicle.name,
          brand: vehicle.brand,
          model: vehicle.model,
          year: vehicle.year,
          licensePlate: vehicle.plate,
        },
      })
    }
    console.log(`✅ ${backupData.vehicles.length} veículos importados`)

    // 7. Importar despesas de veículos (pulando - não existe no schema atual)
    console.log('⏭️  Pulando despesas de veículos (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.vehicleExpenses.length} despesas de veículos ignoradas`)

    // 8. Importar manutenções agendadas (pulando - não existe no schema atual)
    console.log('⏭️  Pulando manutenções agendadas (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.scheduledMaintenances.length} manutenções ignoradas`)

    // 9. Importar metas financeiras
    console.log('🎯 Importando metas financeiras...')
    for (const goal of backupData.financialGoals) {
      await prisma.financialGoal.create({
        data: {
          id: goal.id,
          userId,
          name: goal.name,
          targetAmount: goal.targetAmount,
          currentAmount: 0,
          deadline: new Date(goal.endDate),
        },
      })
    }
    console.log(`✅ ${backupData.financialGoals.length} metas importadas`)

    // 10. Importar contribuições para metas (pulando - não existe no schema atual)
    console.log('⏭️  Pulando contribuições (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.goalContributions.length} contribuições ignoradas`)

    console.log('✨ Importação concluída com sucesso!')
  } catch (error) {
    console.error('❌ Erro na importação:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Uso do script
const backupFilePath = process.argv[2]
const userId = process.argv[3]

if (!backupFilePath || !userId) {
  console.error('❌ Uso: ts-node import-backup.ts <caminho-do-arquivo> <userId>')
  process.exit(1)
}

importBackup(backupFilePath, userId)
