#!/bin/bash

# Script para diagnosticar e corrigir o usuário chorstconsult@gmail.com no KVM
# Execute: bash fix-consult-admin.sh

echo "🔍 Iniciando diagnóstico de usuário no KVM..."
echo "📧 Alvo: chorstconsult@gmail.com"

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm

# Criar script temporário de diagnóstico
cat > /tmp/fix_consult_admin.ts << 'TSFILE'
import { prisma } from './src/lib/prisma';

async function main() {
  const targetEmail = 'chorstconsult@gmail.com';
  console.log(`\n🕵️  Buscando usuário: ${targetEmail}`);

  try {
    // Tentar encontrar o usuário
    const user = await prisma.user.findUnique({
      where: { email: targetEmail }
    });

    if (!user) {
      console.log('\n❌ Usuário NÃO encontrado no banco de dados.');
      console.log('   Status: N/A (Não registrado)');
      console.log('   Ação: O usuário precisa fazer login na aplicação pelo menos uma vez.');
      
      console.log('\n📋 Usuários registrados recentemente:');
      const recentUsers = await prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { email: true, name: true, role: true, createdAt: true }
      });
      
      if (recentUsers.length > 0) {
        console.table(recentUsers);
      } else {
        console.log('   (Nenhum usuário encontrado)');
      }
      
    } else {
      console.log('\n✅ Usuário encontrado!');
      console.log(`   ID: ${user.id}`);
      console.log(`   Nome: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role Atual: ${user.role}`);
      
      if (user.role !== 'admin') {
        console.log('\n⚙️  Atualizando permissão para ADMIN...');
        const updated = await prisma.user.update({
          where: { id: user.id },
          data: { role: 'admin' }
        });
        console.log(`✨ Sucesso! Novo Role: ${updated.role}`);
      } else {
        console.log('\n👍 Usuário já é ADMIN.');
      }
    }
  } catch (error) {
    console.error('\n❌ Erro ao acessar banco de dados:', error);
  }
}

main();
TSFILE

# Executar
echo "🚀 Executando script TS..."
npx tsx /tmp/fix_consult_admin.ts

# Limpar
rm /tmp/fix_consult_admin.ts
EOF

echo ""
echo "✅ Operação concluída!"