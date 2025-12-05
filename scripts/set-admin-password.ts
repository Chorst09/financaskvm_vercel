import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const adminEmail = 'chorstconsult@gmail.com';
  const password = 'Admin@123'; // Senha temporária
  
  const user = await prisma.user.findUnique({
    where: { email: adminEmail }
  });
  
  if (!user) {
    console.log('❌ Usuário não encontrado');
    return;
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  await prisma.user.update({
    where: { email: adminEmail },
    data: { password: hashedPassword }
  });
  
  console.log('✅ Senha definida com sucesso!');
  console.log('\n📧 Email:', adminEmail);
  console.log('🔑 Senha:', password);
  console.log('\n⚠️  IMPORTANTE: Altere esta senha após o primeiro login!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
