import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@financaszen.com';
  const password = 'admin123';
  const name = 'Administrador';

  console.log('🔧 Criando usuário administrador...\n');

  // Verificar se já existe
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    console.log('✅ Usuário admin já existe!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Senha: ${password}`);
    console.log('');
    
    // Atualizar para garantir que é admin
    await prisma.user.update({
      where: { email },
      data: {
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
      },
    });
    
    console.log('✅ Permissões atualizadas!');
    return;
  }

  // Criar hash da senha
  const hashedPassword = await bcrypt.hash(password, 10);

  // Criar usuário
  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
    },
  });

  console.log('✅ Usuário administrador criado com sucesso!');
  console.log('');
  console.log('📋 CREDENCIAIS:');
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Senha: ${password}`);
  console.log('');
  console.log('🎯 PRÓXIMOS PASSOS:');
  console.log('1. Acesse: http://localhost:3003/auth/signin');
  console.log(`2. Faça login com: ${email}`);
  console.log(`3. Senha: ${password}`);
  console.log('4. O menu "ADMINISTRAÇÃO" aparecerá automaticamente');
  console.log('5. Acesse: http://localhost:3003/admin/users');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
