#!/bin/bash

echo "🔍 Verificando roles de admin no banco de dados..."

ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm

cat > check-admin.js << 'SCRIPT'
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAdmin() {
  try {
    console.log('🔍 Verificando chorstconsult@gmail.com...');
    const chorst = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });
    
    if (chorst) {
      console.log('✅ Encontrado:');
      console.log(`   ID: ${chorst.id}`);
      console.log(`   Email: ${chorst.email}`);
      console.log(`   Name: ${chorst.name}`);
      console.log(`   Role: ${chorst.role}`);
      console.log(`   Status: ${chorst.status}`);
    } else {
      console.log('❌ Não encontrado');
    }

    console.log('\n🔍 Verificando admin@financaskvm.com...');
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@financaskvm.com' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });
    
    if (admin) {
      console.log('✅ Encontrado:');
      console.log(`   ID: ${admin.id}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Name: ${admin.name}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Status: ${admin.status}`);
    } else {
      console.log('❌ Não encontrado');
    }

    console.log('\n📋 Todos os admins:');
    const admins = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });
    
    if (admins.length > 0) {
      admins.forEach(a => {
        console.log(`   - ${a.email} (${a.name}) - Role: ${a.role}, Status: ${a.status}`);
      });
    } else {
      console.log('   ❌ Nenhum admin encontrado');
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdmin();
SCRIPT

node check-admin.js
rm check-admin.js
EOF
