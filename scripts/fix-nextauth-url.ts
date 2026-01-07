// Este script mostra como configurar corretamente as variáveis de ambiente no Vercel

console.log('🔧 INSTRUÇÕES PARA CORRIGIR NEXTAUTH_URL NO VERCEL:');
console.log('');
console.log('1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon/settings/environment-variables');
console.log('');
console.log('2. Procure por NEXTAUTH_URL e DELETE a variável existente');
console.log('');
console.log('3. Adicione uma nova variável:');
console.log('   Nome: NEXTAUTH_URL');
console.log('   Valor: https://financas-neon.vercel.app');
console.log('   Ambiente: Production');
console.log('');
console.log('4. Salve e faça um novo deploy');
console.log('');
console.log('⚠️  IMPORTANTE: Não use aspas nem quebras de linha!');
console.log('');
console.log('📋 OUTRAS VARIÁVEIS NECESSÁRIAS:');
console.log('');
console.log('NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=');
console.log('DATABASE_URL=postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
console.log('GOOGLE_CLIENT_ID=207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com');
console.log('GOOGLE_CLIENT_SECRET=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');
console.log('');
console.log('🚀 Após configurar, faça: npx vercel --prod');