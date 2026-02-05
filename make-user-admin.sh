#!/bin/bash

EMAIL="${1:-chorstconsult@gmail.com}"

echo "🔐 Fazendo $EMAIL admin..."

ssh root@72.60.195.200 << EOF
cd /var/www/financaskvm

# Criar script temporário
cat > /tmp/make_admin_temp.ts << 'TSFILE'
import { prisma } from './src/lib/prisma';

async function main() {
  const email = '$EMAIL';
  console.log(\`🔍 Buscando usuário: \${email}\`);
  
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      console.log('❌ Usuário não encontrado.');
      console.log('📋 Usuários recentes:');
      const users = await prisma.user.findMany({ 
        take: 5, 
        orderBy: { createdAt: 'desc' }, 
        select: { email: true, name: true, role: true } 
      });
      console.table(users);
      process.exit(1);
    }
    
    if (user.role === 'admin') {
      console.log('✅ Usuário já é admin.');
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: 'admin' }
      });
      console.log('🎉 Usuário promovido a admin com sucesso!');
    }
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}
main();
TSFILE

npx tsx /tmp/make_admin_temp.ts
rm /tmp/make_admin_temp.ts
EOF
