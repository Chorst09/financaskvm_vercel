import { prisma } from '../src/lib/prisma';

async function main() {
  const adminEmail = 'chorstconsult@gmail.com';
  
  const existingUser = await prisma.user.findUnique({
    where: { email: adminEmail }
  });
  
  if (existingUser) {
    console.log('✅ Usuário admin já existe:', existingUser);
    return;
  }
  
  console.log('❌ Usuário admin não encontrado. Criando...');
  
  const newUser = await prisma.user.create({
    data: {
      email: adminEmail,
      name: 'Admin',
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
    }
  });
  
  console.log('✅ Usuário admin criado:', newUser);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
