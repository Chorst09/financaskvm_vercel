import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreUsers() {
  try {
    console.log('👥 RESTAURANDO USUÁRIOS\n');
    
    // Ler backup
    const backupPath = path.join(process.cwd(), 'public/Backup/backup-full-2026-01-20T13-39-14.json');
    const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log(`📂 Backup carregado\n`);
    
    let userCount = 0;
    if (backup.users && backup.users.length > 0) {
      console.log('Restaurando usuários...');
      for (const user of backup.users) {
        try {
          // Não sobrescrever o admin
          if (user.email === 'chorstconsult@gmail.com') {
            console.log(`   ⏭️  Pulando admin (já existe)`);
            continue;
          }
          
          await prisma.user.upsert({
            where: { email: user.email },
            update: {
              name: user.name,
              status: user.status,
              licenseStatus: user.licenseStatus,
              role: user.role,
            },
            create: {
              id: user.id,
              email: user.email,
              name: user.name,
              password: user.password,
              status: user.status,
              licenseStatus: user.licenseStatus,
              role: user.role,
              googleDriveConnected: user.googleDriveConnected || false,
            },
          });
          userCount++;
          console.log(`   ✅ ${user.email}`);
        } catch (err) {
          console.log(`   ⚠️  Erro ao restaurar ${user.email}`);
        }
      }
    }
    
    console.log(`\n✅ ${userCount} usuários restaurados!`);
    
    // Listar todos os usuários
    const allUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, status: true },
    });
    
    console.log(`\n📋 Total de usuários no banco: ${allUsers.length}`);
    allUsers.forEach(u => {
      console.log(`   - ${u.email} (${u.role}) - ${u.status}`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreUsers();
