/**
 * Script para gerar hash da senha Admin@123
 */

import bcrypt from 'bcryptjs';

async function generateHash() {
  const password = 'Admin@123';
  
  console.log('🔐 Gerando hash para senha:', password);
  
  const hash = await bcrypt.hash(password, 10);
  
  console.log('✅ Hash gerado:', hash);
  
  // Testar o hash
  const isValid = await bcrypt.compare(password, hash);
  console.log('🧪 Teste de verificação:', isValid ? '✅ Válido' : '❌ Inválido');
  
  return hash;
}

generateHash().catch(console.error);