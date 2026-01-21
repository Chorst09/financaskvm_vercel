import dotenv from 'dotenv';
import path from 'path';

// Carregar .env
dotenv.config({ path: path.join(process.cwd(), '.env') });

console.log('🔍 VERIFICANDO VARIÁVEIS DO NEXTAUTH\n');

console.log('📋 Variáveis de Ambiente:');
console.log(`   NEXTAUTH_URL: ${process.env.NEXTAUTH_URL || '❌ NÃO DEFINIDA'}`);
console.log(`   NEXTAUTH_SECRET: ${process.env.NEXTAUTH_SECRET ? '✅ Definida' : '❌ NÃO DEFINIDA'}`);
console.log(`   DATABASE_URL: ${process.env.DATABASE_URL ? '✅ Definida' : '❌ NÃO DEFINIDA'}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`   VERCEL: ${process.env.VERCEL || 'não'}`);

console.log('\n🔐 Credenciais Google:');
console.log(`   GOOGLE_CLIENT_ID: ${process.env.GOOGLE_CLIENT_ID ? '✅ Definida' : '❌ NÃO DEFINIDA'}`);
console.log(`   GOOGLE_CLIENT_SECRET: ${process.env.GOOGLE_CLIENT_SECRET ? '✅ Definida' : '❌ NÃO DEFINIDA'}`);

console.log('\n📊 Informações do Build:');
console.log(`   SKIP_ENV_VALIDATION: ${process.env.SKIP_ENV_VALIDATION || 'não'}`);
console.log(`   CI: ${process.env.CI || 'não'}`);

// Verificar se as variáveis têm valores válidos
console.log('\n✅ VALIDAÇÃO:');

if (!process.env.NEXTAUTH_URL) {
  console.log('❌ NEXTAUTH_URL não está definida!');
} else if (!process.env.NEXTAUTH_URL.startsWith('https://')) {
  console.log('❌ NEXTAUTH_URL não começa com https://');
} else {
  console.log('✅ NEXTAUTH_URL válida:', process.env.NEXTAUTH_URL);
}

if (!process.env.NEXTAUTH_SECRET) {
  console.log('❌ NEXTAUTH_SECRET não está definida!');
} else if (process.env.NEXTAUTH_SECRET.length < 20) {
  console.log('❌ NEXTAUTH_SECRET muito curta');
} else {
  console.log('✅ NEXTAUTH_SECRET válida (', process.env.NEXTAUTH_SECRET.length, 'caracteres)');
}

if (!process.env.DATABASE_URL) {
  console.log('❌ DATABASE_URL não está definida!');
} else if (!process.env.DATABASE_URL.includes('postgresql')) {
  console.log('❌ DATABASE_URL não é PostgreSQL');
} else {
  console.log('✅ DATABASE_URL válida');
}
