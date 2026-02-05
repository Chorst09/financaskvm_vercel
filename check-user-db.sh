#!/bin/bash

echo "🔍 Verificando usuário no banco de dados..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
npx tsx << 'SCRIPT'
import { prisma } from './src/lib/prisma';

async function checkUser() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });
    
    if (user) {
      console.log('✅ Usuário encontrado:');
      console.log(JSON.stringify(user, null, 2));
    } else {
      console.log('❌ Usuário não encontrado');
    }
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
SCRIPT
EOF
