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
    console.log(`📁 Arquivo: ${filePath}`)
    console.log(`👤 Usuário: ${userId}`)
    console.log('')
    
    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      throw new Error(`Arquivo não encontrado: ${filePath}`)
    }
    
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })
    
    if (!user) {
      throw new Error(`Usuário não encontrado: ${userId}`)
    }
    
    console.log(`✅ Usuário encontrado: ${user.email}`)
    console.log('')
    
    // Ler arquivo de backup
    const backupData: BackupData = JSON.parse(
      fs.readFileSync(filePath, 'utf-8')
    )
    
    console.log('📊 Estatísticas do backup:')
    console.log(`   - Contas bancárias: ${backupData.bankAccounts?.length || 0}`)
    console.log(`   - Cartões de crédito: ${backupData.creditCards?.length || 0}`)
    console.log(`   - Categorias: ${backupData.customCategories?.length || 0}`)
    console.log(`   - Transações: ${backupData.transactions?.length || 0}`)
    console.log(`   - Veículos: ${backupData.vehicles?.length || 0}`)
    console.log(`   - Metas financeiras: ${backupData.financialGoals?.length || 0}`)
    console.log('')

    // 1. Importar contas bancárias
    console.log('📊 Importando contas bancárias...')
    for (const account of backupData.bankAccounts) {
      const accountNumber = account.id.slice(-4)
      await prisma.bankAccount.upsert({
        where: {
          userId_accountNumber: {
            userId,
            accountNumber,
          },
        },
        update: {
          name: account.bankName,
          accountType: account.accountType,
          balance: account.balance,
        },
        create: {
          id: account.id,
          userId,
          name: account.bankName,
          accountNumber,
          accountType: account.accountType,
          balance: account.balance,
        },
      })
    }
    console.log(`✅ ${backupData.bankAccounts.length} contas importadas`)

    // 2. Importar cartões de crédito
    console.log('💳 Importando cartões de crédito...')
    for (const card of backupData.creditCards) {
      const cardNumber = card.id.slice(-4)
      await prisma.creditCard.upsert({
        where: {
          userId_cardNumber: {
            userId,
            cardNumber,
          },
        },
        update: {
          name: `${card.bankName} ${card.cardFlag}`,
          limit: card.creditLimit,
          currentBalance: 0,
          dueDay: card.dueDateDay,
          closingDay: card.dueDateDay - 7 > 0 ? card.dueDateDay - 7 : card.dueDateDay + 23,
        },
        create: {
          id: card.id,
          userId,
          name: `${card.bankName} ${card.cardFlag}`,
          cardNumber,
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
      await prisma.category.upsert({
        where: {
          userId_name: {
            userId,
            name: category.name,
          },
        },
        update: {
          type: category.type,
          color: '#3b82f6',
        },
        create: {
          id: category.id,
          userId,
          name: category.name,
          type: category.type,
          color: '#3b82f6',
        },
      })
    }
    console.log(`✅ ${backupData.customCategories.length} categorias importadas`)

    // 4. Importar transações
    console.log('💰 Importando transações...')
    let transactionCount = 0
    let transactionErrors = 0
    
    for (const transaction of backupData.transactions) {
      try {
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

        await prisma.transaction.upsert({
          where: { id: transaction.id },
          update: {
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            categoryId,
            date: new Date(transaction.date),
            bankAccountId: transaction.bankAccountId || null,
            creditCardId: transaction.creditCardId || null,
            status: transaction.status || 'completed',
          },
          create: {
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
        transactionCount++
      } catch (error) {
        transactionErrors++
        console.error(`   ⚠️  Erro na transação ${transaction.id}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
      }
    }
    console.log(`✅ ${transactionCount}/${backupData.transactions.length} transações importadas`)
    if (transactionErrors > 0) {
      console.log(`⚠️  ${transactionErrors} transações com erro`)
    }

    // 5. Importar itens de previsão (pulando - não existe no schema atual)
    console.log('⏭️  Pulando previsões (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.forecastItems.length} previsões ignoradas`)

    // 6. Importar veículos
    console.log('🚗 Importando veículos...')
    for (const vehicle of backupData.vehicles) {
      await prisma.vehicle.upsert({
        where: {
          userId_licensePlate: {
            userId,
            licensePlate: vehicle.plate,
          },
        },
        update: {
          name: vehicle.name,
          brand: vehicle.brand,
          model: vehicle.model,
          year: vehicle.year,
        },
        create: {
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
    let goalsCount = 0
    let goalsErrors = 0
    
    for (const goal of backupData.financialGoals) {
      try {
        // Validar data
        const deadline = new Date(goal.endDate)
        if (isNaN(deadline.getTime())) {
          console.error(`   ⚠️  Meta "${goal.name}" tem data inválida: ${goal.endDate}`)
          goalsErrors++
          continue
        }

        await prisma.financialGoal.upsert({
          where: { id: goal.id },
          update: {
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            deadline,
          },
          create: {
            id: goal.id,
            userId,
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            deadline,
          },
        })
        goalsCount++
      } catch (error) {
        goalsErrors++
        console.error(`   ⚠️  Erro na meta ${goal.name}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
      }
    }
    console.log(`✅ ${goalsCount}/${backupData.financialGoals.length} metas importadas`)
    if (goalsErrors > 0) {
      console.log(`⚠️  ${goalsErrors} metas com erro`)
    }

    // 10. Importar contribuições para metas (pulando - não existe no schema atual)
    console.log('⏭️  Pulando contribuições (não existe no schema atual)...')
    console.log(`ℹ️  ${backupData.goalContributions.length} contribuições ignoradas`)

    console.log('')
    console.log('✨ Importação concluída com sucesso!')
    console.log('')
    console.log('📊 Resumo:')
    console.log(`   ✅ Contas bancárias: ${backupData.bankAccounts.length}`)
    console.log(`   ✅ Cartões de crédito: ${backupData.creditCards.length}`)
    console.log(`   ✅ Categorias: ${backupData.customCategories.length}`)
    console.log(`   ✅ Transações: ${transactionCount}/${backupData.transactions.length}`)
    console.log(`   ✅ Veículos: ${backupData.vehicles.length}`)
    console.log(`   ✅ Metas financeiras: ${backupData.financialGoals.length}`)
    console.log('')
    console.log('💡 Próximos passos:')
    console.log('   1. Acesse o sistema e verifique os dados importados')
    console.log('   2. Confira se os saldos das contas estão corretos')
    console.log('   3. Verifique se as transações estão vinculadas corretamente')
    console.log('')
  } catch (error) {
    console.error('')
    console.error('❌ Erro na importação:', error)
    console.error('')
    if (error instanceof Error) {
      console.error('💡 Detalhes do erro:', error.message)
    }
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
