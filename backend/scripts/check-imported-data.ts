import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'

const prisma = new PrismaClient()

async function checkImportedData(userId: string) {
  try {
    console.log('🔍 Verificando dados importados do backup...')
    console.log('')

    // Ler backup
    const backupData = JSON.parse(fs.readFileSync('backup.json', 'utf-8'))
    
    console.log('📦 Dados no backup:')
    console.log(`   - Transações: ${backupData.transactions.length}`)
    console.log(`   - Contas: ${backupData.bankAccounts.length}`)
    console.log(`   - Cartões: ${backupData.creditCards.length}`)
    console.log(`   - Categorias: ${backupData.customCategories.length}`)
    console.log(`   - Veículos: ${backupData.vehicles.length}`)
    console.log('')

    // Verificar transações específicas do backup
    console.log('💰 Verificando transações do backup...')
    for (const transaction of backupData.transactions) {
      const found = await prisma.transaction.findUnique({
        where: { id: transaction.id },
        include: {
          category: true,
          bankAccount: true,
        },
      })
      
      if (found) {
        console.log(`   ✅ ${transaction.description} - R$ ${transaction.amount}`)
      } else {
        console.log(`   ❌ ${transaction.description} - NÃO ENCONTRADA`)
      }
    }
    console.log('')

    // Verificar contas
    console.log('🏦 Verificando contas bancárias do backup...')
    for (const account of backupData.bankAccounts) {
      const found = await prisma.bankAccount.findFirst({
        where: {
          userId,
          accountNumber: account.id.slice(-4),
        },
      })
      
      if (found) {
        console.log(`   ✅ ${account.bankName}`)
      } else {
        console.log(`   ❌ ${account.bankName} - NÃO ENCONTRADA`)
      }
    }
    console.log('')

    // Verificar cartões
    console.log('💳 Verificando cartões do backup...')
    for (const card of backupData.creditCards) {
      const found = await prisma.creditCard.findFirst({
        where: {
          userId,
          cardNumber: card.id.slice(-4),
        },
      })
      
      if (found) {
        console.log(`   ✅ ${card.bankName} ${card.cardFlag}`)
      } else {
        console.log(`   ❌ ${card.bankName} ${card.cardFlag} - NÃO ENCONTRADO`)
      }
    }
    console.log('')

    // Verificar categorias
    console.log('🏷️  Verificando categorias do backup...')
    for (const category of backupData.customCategories) {
      const found = await prisma.category.findFirst({
        where: {
          userId,
          name: category.name,
        },
      })
      
      if (found) {
        console.log(`   ✅ ${category.name}`)
      } else {
        console.log(`   ❌ ${category.name} - NÃO ENCONTRADA`)
      }
    }
    console.log('')

    // Verificar veículos
    console.log('🚗 Verificando veículos do backup...')
    for (const vehicle of backupData.vehicles) {
      const found = await prisma.vehicle.findFirst({
        where: {
          userId,
          licensePlate: vehicle.plate,
        },
      })
      
      if (found) {
        console.log(`   ✅ ${vehicle.name} - ${vehicle.plate}`)
      } else {
        console.log(`   ❌ ${vehicle.name} - NÃO ENCONTRADO`)
      }
    }
    console.log('')

    console.log('✅ Verificação concluída!')

  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

const userId = process.argv[2]

if (!userId) {
  console.error('❌ Uso: npm run check-imported <userId>')
  process.exit(1)
}

checkImportedData(userId)
