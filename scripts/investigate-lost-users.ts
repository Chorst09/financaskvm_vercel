import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function investigateLostUsers() {
  try {
    console.log('🔍 Investigando usuários perdidos...\n')

    // Verificar todos os usuários
    const users = await prisma.user.findMany({
      include: {
        familyMemberships: {
          include: {
            family: true
          }
        },
        licenses: {
          include: {
            plan: true
          }
        }
      }
    })

    console.log(`👥 Total de usuários no banco: ${users.length}\n`)

    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco!')
      console.log('\n💡 Possíveis causas:')
      console.log('   1. Os dados foram perdidos durante a migração')
      console.log('   2. O banco foi resetado')
      console.log('   3. Estamos conectados ao banco errado')
      return
    }

    // Listar todos os usuários
    for (const user of users) {
      console.log('👤 Usuário:')
      console.log(`   Email: ${user.email}`)
      console.log(`   Nome: ${user.name || 'Não informado'}`)
      console.log(`   Role: ${user.role}`)
      console.log(`   Criado em: ${user.createdAt.toLocaleDateString('pt-BR')}`)
      console.log(`   Famílias: ${user.familyMemberships.length}`)
      
      if (user.familyMemberships.length > 0) {
        user.familyMemberships.forEach(fm => {
          console.log(`     - ${fm.family.name} (${fm.role})`)
        })
      }
      
      console.log(`   Licenças: ${user.licenses.length}`)
      if (user.licenses.length > 0) {
        user.licenses.forEach(l => {
          console.log(`     - ${l.plan.displayName} (${l.status}) - Expira: ${l.expiryDate.toLocaleDateString('pt-BR')}`)
        })
      }
      console.log()
    }

    // Verificar contas do NextAuth
    const accounts = await prisma.account.findMany({
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })

    console.log(`🔐 Contas NextAuth: ${accounts.length}`)
    accounts.forEach(acc => {
      console.log(`   - ${acc.user.email} (${acc.provider})`)
    })

    // Verificar sessões ativas
    const sessions = await prisma.session.findMany({
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    })

    console.log(`\n📱 Sessões ativas: ${sessions.length}`)
    sessions.forEach(s => {
      console.log(`   - ${s.user.email} (expira: ${s.expires.toLocaleDateString('pt-BR')})`)
    })

    // Verificar histórico de migrations
    console.log('\n📜 Verificando histórico de migrations...')
    const migrations = await prisma.$queryRaw<Array<{ migration_name: string, finished_at: Date }>>`
      SELECT migration_name, finished_at 
      FROM _prisma_migrations 
      ORDER BY finished_at DESC 
      LIMIT 10
    `

    console.log('Últimas 10 migrations:')
    migrations.forEach(m => {
      console.log(`   - ${m.migration_name} (${m.finished_at.toLocaleDateString('pt-BR')})`)
    })

  } catch (error) {
    console.error('❌ Erro na investigação:', error)
  } finally {
    await prisma.$disconnect()
  }
}

investigateLostUsers()
