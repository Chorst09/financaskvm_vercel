import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function listUsers() {
  try {
    console.log('👥 Listando usuários do sistema...\n')
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco de dados.')
      console.log('💡 Crie um usuário primeiro com: npm run create-admin')
      return
    }

    console.log(`✅ ${users.length} usuário(s) encontrado(s):\n`)
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'}`)
      console.log(`   📧 Email: ${user.email}`)
      console.log(`   🆔 ID: ${user.id}`)
      console.log(`   👤 Role: ${user.role}`)
      console.log(`   📊 Status: ${user.status}`)
      console.log(`   🎫 Licença: ${user.licenseStatus}`)
      console.log(`   📅 Criado em: ${user.createdAt.toLocaleDateString('pt-BR')}`)
      console.log('')
    })

    console.log('💡 Para importar dados para um usuário, use:')
    console.log(`   npm run import-backup backup.json <USER_ID>`)
    console.log('')
    console.log('📋 Exemplo:')
    console.log(`   npm run import-backup backup.json ${users[0].id}`)
    
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

listUsers()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erro fatal:', error)
    process.exit(1)
  })
