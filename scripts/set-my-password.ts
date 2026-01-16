#!/usr/bin/env tsx

/**
 * Script para definir sua senha
 * 
 * Uso:
 *   npx tsx scripts/set-my-password.ts "sua_senha_aqui"
 */

import { prisma } from '../src/lib/prisma.ts';
import bcrypt from 'bcryptjs';

async function setPassword() {
  const newPassword = process.argv[2];

  if (!newPassword) {
    console.log('❌ Erro: Você precisa fornecer a senha');
    console.log('');
    console.log('Uso:');
    console.log('  npx tsx scripts/set-my-password.ts "sua_senha"');
    console.log('');
    console.log('Exemplo:');
    console.log('  npx tsx scripts/set-my-password.ts "minhasenha123"');
    process.exit(1);
  }

  console.log('🔐 Definindo nova senha...\n');

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { email: 'chorstconsult@gmail.com' },
    data: { password: hashedPassword }
  });

  console.log('✅ Senha atualizada com sucesso!');
  console.log('');
  console.log('📝 Credenciais:');
  console.log('   Email: chorstconsult@gmail.com');
  console.log('   Senha: [a senha que você definiu]');
  console.log('');
  console.log('Agora você pode fazer login no sistema!');
}

setPassword()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erro:', error);
    process.exit(1);
  });
