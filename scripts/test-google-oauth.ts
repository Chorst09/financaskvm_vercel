import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

console.log('\n🔍 Verificando Configuração do Google OAuth\n');

const checks = [
  {
    name: 'GOOGLE_CLIENT_ID',
    value: process.env.GOOGLE_CLIENT_ID,
    required: true,
  },
  {
    name: 'GOOGLE_CLIENT_SECRET',
    value: process.env.GOOGLE_CLIENT_SECRET,
    required: true,
  },
  {
    name: 'NEXTAUTH_URL',
    value: process.env.NEXTAUTH_URL,
    required: true,
  },
  {
    name: 'NEXTAUTH_SECRET',
    value: process.env.NEXTAUTH_SECRET,
    required: true,
  },
];

let hasErrors = false;

checks.forEach(check => {
  const exists = !!check.value;
  const icon = exists ? '✅' : '❌';
  
  if (check.required && !exists) {
    hasErrors = true;
  }
  
  console.log(`${icon} ${check.name}: ${exists ? 'Configurado' : 'FALTANDO'}`);
  
  if (exists && check.name === 'GOOGLE_CLIENT_ID') {
    console.log(`   Valor: ${check.value?.substring(0, 20)}...`);
  }
  
  if (exists && check.name === 'NEXTAUTH_URL') {
    console.log(`   Valor: ${check.value}`);
    
    // Verificar se a URL está correta
    if (!check.value?.startsWith('http://localhost:3003')) {
      console.log('   ⚠️  AVISO: URL deveria ser http://localhost:3003');
    }
  }
});

console.log('\n📋 URLs que devem estar configuradas no Google Cloud Console:\n');
console.log('Authorized JavaScript origins:');
console.log(`  - ${process.env.NEXTAUTH_URL || 'http://localhost:3003'}`);
console.log('\nAuthorized redirect URIs:');
console.log(`  - ${process.env.NEXTAUTH_URL || 'http://localhost:3003'}/api/auth/callback/google`);

console.log('\n📝 Escopos necessários:');
console.log('  - openid');
console.log('  - email (.../auth/userinfo.email)');
console.log('  - profile (.../auth/userinfo.profile)');

if (hasErrors) {
  console.log('\n❌ Há variáveis faltando! Configure o arquivo .env.local\n');
  process.exit(1);
} else {
  console.log('\n✅ Todas as variáveis estão configuradas!\n');
  console.log('Próximos passos:');
  console.log('1. Verifique se as URLs estão configuradas no Google Cloud Console');
  console.log('2. Verifique se os escopos estão adicionados na tela de consentimento');
  console.log('3. Verifique se seu email está nos test users (se em modo Testing)');
  console.log('4. Limpe o cache do navegador');
  console.log('5. Teste o login: http://localhost:3003/auth/signin\n');
}
