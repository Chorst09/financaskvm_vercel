import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

async function restoreMissingData() {
  try {
    console.log('🚀 Iniciando restauração de dados faltantes...\n')

    // Ler o arquivo JSON
    const backupPath = path.join(process.cwd(), 'backup-complete.json')
    
    if (!fs.existsSync(backupPath)) {
      console.error('❌ Arquivo backup-complete.json não encontrado!')
      return
    }

    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'))

    // Buscar o usuário
    const user = await prisma.user.findFirst({
      where: { email: 'chorstconsult@gmail.com' }
    })

    if (!user) {
      console.error('❌ Usuário não encontrado!')
      return
    }

    // Buscar a família do usuário
    const familyMember = await prisma.familyMember.findFirst({
      where: { 
        userId: user.id,
        role: 'owner'
      },
      include: { family: true }
    })

    if (!familyMember) {
      console.error('❌ Família não encontrada!')
      return
    }

    const family = familyMember.family
    console.log(`✓ Usuário: ${user.email}`)
    console.log(`✓ Família: ${family.name}\n`)

    // 1. Restaurar Categorias
    console.log('📁 Restaurando categorias...')
    let categoriesImported = 0
    if (backupData.customCategories && backupData.customCategories.length > 0) {
      for (const category of backupData.customCategories) {
        try {
          await prisma.category.upsert({
            where: { 
              familyId_name: {
                familyId: family.id,
                name: category.name
              }
            },
            update: {
              type: category.type,
              color: category.color || '#3b82f6',
              icon: category.icon || 'tag'
            },
            create: {
              userId: user.id,
              familyId: family.id,
              name: category.name,
              type: category.type,
              color: category.color || '#3b82f6',
              icon: category.icon || 'tag'
            }
          })
          console.log(`  ✓ ${category.name} (${category.type})`)
          categoriesImported++
        } catch (error: any) {
          console.error(`  ❌ Erro ao importar categoria ${category.name}: ${error.message}`)
        }
      }
    }
    console.log(`✅ ${categoriesImported} categorias restauradas\n`)

    // 2. Restaurar Investimentos
    console.log('📈 Restaurando investimentos...')
    let investmentsImported = 0
    if (backupData.investments && backupData.investments.length > 0) {
      for (const investment of backupData.investments) {
        try {
          const existing = await prisma.investment.findUnique({
            where: { id: investment.id }
          })

          if (existing) {
            console.log(`  ⏭️  Já existe: ${investment.name}`)
            continue
          }

          await prisma.investment.create({
            data: {
              id: investment.id,
              userId: user.id,
              familyId: family.id,
              name: investment.name,
              type: investment.type,
              initialAmount: investment.initialAmount || investment.amount || 0,
              currentAmount: investment.currentAmount || investment.amount || 0,
              purchaseDate: investment.purchaseDate ? new Date(investment.purchaseDate) : new Date()
            }
          })
          const amount = investment.initialAmount || investment.amount || 0
          console.log(`  ✓ ${investment.name} - R$ ${amount.toFixed(2)}`)
          investmentsImported++
        } catch (error: any) {
          console.error(`  ❌ Erro ao importar investimento ${investment.name}: ${error.message}`)
        }
      }
    }
    console.log(`✅ ${investmentsImported} investimentos restaurados\n`)

    // 3. Restaurar Itens de Previsão
    console.log('📅 Restaurando itens de previsão...')
    let forecastsImported = 0
    let forecastsSkipped = 0
    let forecastsErrors = 0
    
    if (backupData.forecastItems && backupData.forecastItems.length > 0) {
      console.log(`   Total no backup: ${backupData.forecastItems.length}`)
      
      for (const item of backupData.forecastItems) {
        try {
          // Verificar se já existe
          if (item.id) {
            const existing = await prisma.forecastItem.findUnique({
              where: { id: item.id }
            })

            if (existing) {
              forecastsSkipped++
              continue
            }
          }

          // Preparar dados
          const forecastData: any = {
            userId: user.id,
            familyId: family.id,
            description: item.description,
            amount: item.amount,
            type: item.type,
            category: item.category || 'Outros',
            date: new Date(item.date),
            isFixed: item.isFixed || false
          }

          if (item.id) forecastData.id = item.id
          if (item.dueDate) forecastData.dueDate = new Date(item.dueDate)
          if (item.bankAccountId) forecastData.bankAccountId = item.bankAccountId
          if (item.creditCardId) forecastData.creditCardId = item.creditCardId
          if (item.explicitBankName) forecastData.explicitBankName = item.explicitBankName
          if (item.installmentId) forecastData.installmentId = item.installmentId
          if (item.currentInstallment) forecastData.currentInstallment = item.currentInstallment
          if (item.totalInstallments) forecastData.totalInstallments = item.totalInstallments

          await prisma.forecastItem.create({
            data: forecastData
          })

          forecastsImported++
          
          // Mostrar progresso a cada 50 itens
          if (forecastsImported % 50 === 0) {
            console.log(`  ... ${forecastsImported} itens importados`)
          }
        } catch (error: any) {
          forecastsErrors++
          if (forecastsErrors <= 5) {
            console.error(`  ❌ Erro: ${item.description} - ${error.message}`)
          }
        }
      }
    }
    console.log(`✅ ${forecastsImported} itens de previsão restaurados`)
    if (forecastsSkipped > 0) console.log(`⏭️  ${forecastsSkipped} já existiam`)
    if (forecastsErrors > 0) console.log(`❌ ${forecastsErrors} erros`)

    console.log('\n' + '='.repeat(60))
    console.log('📊 RESUMO FINAL')
    console.log('='.repeat(60))
    console.log(`✅ Categorias: ${categoriesImported}`)
    console.log(`✅ Investimentos: ${investmentsImported}`)
    console.log(`✅ Previsões: ${forecastsImported}`)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('❌ Erro na restauração:', error)
  } finally {
    await prisma.$disconnect()
  }
}

restoreMissingData()
