#!/bin/bash

echo "🔍 Verificando senha do usuário no banco de dados..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm

cat > check-password.js << 'SCRIPT'
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function checkPassword() {
  try {
    console.log('🔍 Verificando chorstconsult@gmail.com...');
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true, password: true, role: true, status: true }
    });
    
    if (user) {
      console.log('✅ Usuário encontrado:');
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Status: ${user.status}`);
      console.log(`   Password hash: ${user.password ? user.password.substring(0, 20) + '...' : 'NULL'}`);
      
      if (user.password) {
        console.log('\n🔐 Testando senha "Chorst@2025"...');
        const match = await bcrypt.compare('Chorst@2025', user.password);
        console.log(`   Resultado: ${match ? '✅ MATCH' : '❌ NÃO MATCH'}`);
      } else {
        console.log('   ⚠️  Usuário não tem senha definida!');
      }
    } else {
      console.log('❌ Usuário não encontrado');
    }

    console.log('\n🔍 Verificando admin@financaskvm.com...');
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@financaskvm.com' },
      select: { id: true, email: true, name: true, password: true, role: true, status: true }
    });
    
    if (admin) {
      console.log('✅ Usuário encontrado:');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Name: ${admin.name}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Status: ${admin.status}`);
      console.log(`   Password hash: ${admin.password ? admin.password.substring(0, 20) + '...' : 'NULL'}`);
    } else {
      console.log('❌ Usuário não encontrado');
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPassword();
SCRIPT

node check-password.js
rm check-password.js
EOF
