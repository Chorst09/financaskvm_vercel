import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

async function createFullBackup() {
  try {
    console.log('💾 Criando backup completo do banco de dados...\n')

    const backup: any = {
      createdAt: new Date().toISOString(),
      version: '1.0.0'
    }

    // Usuários
    console.log('👥 Exportando usuários...')
    backup.users = await prisma.user.findMany()
    console.log(`   ✓ ${backup.users.length} usuários`)

    // Famílias
    console.log('👨‍👩‍👧‍👦 Exportando famílias...')
    backup.families = await prisma.family.findMany()
    console.log(`   ✓ ${backup.families.length} famílias`)

    // Membros de família
    console.log('👥 Exportando membros de família...')
    backup.familyMembers = await prisma.familyMember.findMany()
    console.log(`   ✓ ${backup.familyMembers.length} membros`)

    // Planos de licença
    console.log('📋 Exportando planos de licença...')
    backup.licensePlans = await prisma.licensePlan.findMany()
    console.log(`   ✓ ${backup.licensePlans.length} planos`)

    // Licenças
    console.log('🎫 Exportando licenças...')
    backup.licenses = await prisma.license.findMany()
    console.log(`   ✓ ${backup.licenses.length} licenças`)

    // Contas bancárias
    console.log('🏦 Exportando contas bancárias...')
    backup.bankAccounts = await prisma.bankAccount.findMany()
    console.log(`   ✓ ${backup.bankAccounts.length} contas`)

    // Cartões de crédito
    console.log('💳 Exportando cartões de crédito...')
    backup.creditCards = await prisma.creditCard.findMany()
    console.log(`   ✓ ${backup.creditCards.length} cartões`)

    // Categorias
    console.log('🏷️  Exportando categorias...')
    backup.categories = await prisma.category.findMany()
    console.log(`   ✓ ${backup.categories.length} categorias`)

    // Transações
    console.log('💰 Exportando transações...')
    backup.transactions = await prisma.transaction.findMany()
    console.log(`   ✓ ${backup.transactions.length} transações`)

    // Previsões
    console.log('📅 Exportando previsões...')
    backup.forecastItems = await prisma.forecastItem.findMany()
    console.log(`   ✓ ${backup.forecastItems.length} previsões`)

    // Veículos
    console.log('🚗 Exportando veículos...')
    backup.vehicles = await prisma.vehicle.findMany()
    console.log(`   ✓ ${backup.vehicles.length} veículos`)

    // Despesas de veículos
    console.log('⛽ Exportando despesas de veículos...')
    backup.vehicleExpenses = await prisma.vehicleExpense.findMany()
    console.log(`   ✓ ${backup.vehicleExpenses.length} despesas`)

    // Investimentos
    console.log('📈 Exportando investimentos...')
    backup.investments = await prisma.investment.findMany()
    console.log(`   ✓ ${backup.investments.length} investimentos`)

    // Metas financeiras
    console.log('🎯 Exportando metas financeiras...')
    backup.financialGoals = await prisma.financialGoal.findMany()
    console.log(`   ✓ ${backup.financialGoals.length} metas`)

    // Salvar backup
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
    const filename = `backup-full-${timestamp}.json`
    const filepath = path.join(process.cwd(), filename)

    fs.writeFileSync(filepath, JSON.stringify(backup, null, 2))

    console.log('\n' + '='.repeat(60))
    console.log('✅ BACKUP CRIADO COM SUCESSO!')
    console.log('='.repeat(60))
    console.log(`📁 Arquivo: ${filename}`)
    console.log(`📊 Total de registros: ${
      backup.users.length +
      backup.families.length +
      backup.familyMembers.length +
      backup.licensePlans.length +
      backup.licenses.length +
      backup.bankAccounts.length +
      backup.creditCards.length +
      backup.categories.length +
      backup.transactions.length +
      backup.forecastItems.length +
      backup.vehicles.length +
      backup.vehicleExpenses.length +
      backup.investments.length +
      backup.financialGoals.length
    }`)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('❌ Erro ao criar backup:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createFullBackup()
