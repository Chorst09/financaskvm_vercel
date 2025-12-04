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

async function cleanAndReimport() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'carloshjlg@gmail.com' }
    })

    if (!user) {
      console.error('❌ Usuário não encontrado')
      return
    }

    console.log('🗑️  Limpando dados antigos...')
    
    // Deletar na ordem correta (respeitando foreign keys)
    await prisma.transaction.deleteMany({ where: { userId: user.id } })
    await prisma.category.deleteMany({ where: { userId: user.id } })
    await prisma.vehicle.deleteMany({ where: { userId: user.id } })
    await prisma.creditCard.deleteMany({ where: { userId: user.id } })
    await prisma.bankAccount.deleteMany({ where: { userId: user.id } })
    await prisma.financialGoal.deleteMany({ where: { userId: user.id } })
    
    console.log('✅ Dados antigos removidos')

    // Ler arquivo de backup
    const backupData: BackupData = JSON.parse(
      fs.readFileSync('backup.json', 'utf-8')
    )

    // 1. Importar contas bancárias
    console.log('📊 Importando contas bancárias...')
    const accountIdMap = new Map()
    for (const account of backupData.bankAccounts) {
      const newAccount = await prisma.bankAccount.create({
        data: {
          userId: user.id,
          name: account.bankName,
          accountNumber: account.id.slice(-4),
          accountType: account.accountType,
          balance: account.balance,
        },
      })
      accountIdMap.set(account.id, newAccount.id)
    }
    console.log(`✅ ${backupData.bankAccounts.length} contas importadas`)

    // 2. Importar cartões de crédito
    console.log('💳 Importando cartões de crédito...')
    const cardIdMap = new Map()
    for (const card of backupData.creditCards) {
      const newCard = await prisma.creditCard.create({
        data: {
          userId: user.id,
          name: `${card.bankName} ${card.cardFlag}`,
          cardNumber: card.id.slice(-4),
          limit: card.creditLimit,
          currentBalance: 0,
          dueDay: card.dueDateDay,
          closingDay: card.dueDateDay - 7 > 0 ? card.dueDateDay - 7 : card.dueDateDay + 23,
        },
      })
      cardIdMap.set(card.id, newCard.id)
    }
    console.log(`✅ ${backupData.creditCards.length} cartões importados`)

    // 3. Importar categorias customizadas
    console.log('🏷️  Importando categorias...')
    for (const category of backupData.customCategories) {
      await prisma.category.create({
        data: {
          userId: user.id,
          name: category.name,
          type: category.type,
          color: '#3b82f6',
        },
      })
    }
    console.log(`✅ ${backupData.customCategories.length} categorias importadas`)

    // 4. Importar transações
    console.log('💰 Importando transações...')
    for (const transaction of backupData.transactions) {
      let categoryId = null
      if (transaction.category) {
        const category = await prisma.category.findFirst({
          where: {
            userId: user.id,
            name: transaction.category,
          },
        })
        
        if (!category) {
          const newCategory = await prisma.category.create({
            data: {
              userId: user.id,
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
          userId: user.id,
          description: transaction.description,
          amount: transaction.amount,
          type: transaction.type,
          categoryId,
          date: new Date(transaction.date),
          bankAccountId: transaction.bankAccountId ? accountIdMap.get(transaction.bankAccountId) : null,
          creditCardId: transaction.creditCardId ? cardIdMap.get(transaction.creditCardId) : null,
          status: transaction.status || 'completed',
        },
      })
    }
    console.log(`✅ ${backupData.transactions.length} transações importadas`)

    // 5. Importar veículos
    console.log('🚗 Importando veículos...')
    for (const vehicle of backupData.vehicles) {
      await prisma.vehicle.create({
        data: {
          userId: user.id,
          name: vehicle.name,
          brand: vehicle.brand,
          model: vehicle.model,
          year: vehicle.year,
          licensePlate: vehicle.plate,
        },
      })
    }
    console.log(`✅ ${backupData.vehicles.length} veículos importados`)

    console.log('\n✨ Reimportação concluída com sucesso!')
    
    // Verificar dados
    console.log('\n📊 Resumo dos dados:')
    const counts = {
      bankAccounts: await prisma.bankAccount.count({ where: { userId: user.id } }),
      creditCards: await prisma.creditCard.count({ where: { userId: user.id } }),
      categories: await prisma.category.count({ where: { userId: user.id } }),
      transactions: await prisma.transaction.count({ where: { userId: user.id } }),
      vehicles: await prisma.vehicle.count({ where: { userId: user.id } }),
    }
    
    console.log(`   Contas bancárias: ${counts.bankAccounts}`)
    console.log(`   Cartões de crédito: ${counts.creditCards}`)
    console.log(`   Categorias: ${counts.categories}`)
    console.log(`   Transações: ${counts.transactions}`)
    console.log(`   Veículos: ${counts.vehicles}`)
    
  } catch (error) {
    console.error('❌ Erro:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

cleanAndReimport()
