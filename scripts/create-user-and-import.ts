import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import bcrypt from 'bcryptjs'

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

async function createUserAndImport() {
  try {
    console.log('👤 Verificando usuário...')
    
    // Buscar ou criar usuário
    let user = await prisma.user.findUnique({
      where: { email: 'carloshjlg@gmail.com' }
    })
    
    if (!user) {
      const hashedPassword = await bcrypt.hash('123456', 10)
      user = await prisma.user.create({
        data: {
          email: 'carloshjlg@gmail.com',
          name: 'Carlos',
          password: hashedPassword,
          role: 'user',
          status: 'active',
          licenseStatus: 'trial',
          trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
        },
      })
      console.log(`✅ Usuário criado: ${user.email} (ID: ${user.id})`)
    } else {
      console.log(`✅ Usuário encontrado: ${user.email} (ID: ${user.id})`)
    }
    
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

    console.log('\n✨ Importação concluída com sucesso!')
    console.log(`\n📧 Email: carloshjlg@gmail.com`)
    console.log(`🔑 Senha: 123456`)
    
  } catch (error) {
    console.error('❌ Erro:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

createUserAndImport()
