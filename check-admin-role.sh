#!/bin/bash

# Script para verificar e atualizar o role do usuário "Chorst Admin" (chorst@gmail.com)
# no servidor KVM (72.60.195.200)

echo "🔍 Conectando ao servidor KVM (72.60.195.200)..."
echo "📧 Verificando usuário: chorst@gmail.com"
echo ""

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm

echo "📁 Diretório atual: $(pwd)"
echo ""

# Criar arquivo TypeScript temporário
cat > /tmp/check_admin.ts << 'TSFILE'
import { prisma } from './src/lib/prisma';

async function checkAndFixAdmin() {
  try {
    console.log('🔍 Procurando usuário: chorst@gmail.com');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorst@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado no banco de dados');
      process.exit(1);
    }
    
    console.log('✅ Usuário encontrado:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role atual: ${user.role}`);
    console.log('');
    
    if (user.role !== 'admin') {
      console.log('⚠️  Role não é admin, atualizando...');
      
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'admin' }
      });
      
      console.log('✅ Usuário atualizado com sucesso!');
      console.log(`   Email: ${updated.email}`);
      console.log(`   Novo role: ${updated.role}`);
      console.log('');
      console.log('🎉 "Chorst Admin" agora é um usuário administrador!');
    } else {
      console.log('✅ Usuário já é administrador');
      console.log('   Nenhuma alteração necessária');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao processar usuário:', error);
    process.exit(1);
  }
}

checkAndFixAdmin();
TSFILE

echo "🚀 Executando verificação..."
echo ""

# Executar o script TypeScript
npx ts-node /tmp/check_admin.ts

# Limpar arquivo temporário
rm -f /tmp/check_admin.ts

echo ""
echo "✅ Verificação concluída!"

EOF

echo ""
echo "🎯 Script executado com sucesso!"
