const bcrypt = require('bcryptjs');

// Função para testar senha
async function testPassword() {
  const plainPassword = 'Chorst@2025';
  
  // Conectar ao banco e pegar o hash
  const { Client } = require('pg');
  const client = new Client({
    connectionString: 'postgresql://Chorst:Double%40%402026@209.50.241.25:5432/financaszen'
  });
  
  try {
    await client.connect();
    
    const result = await client.query(
      'SELECT password FROM public.users WHERE email = $1',
      ['chorstconsult@gmail.com']
    );
    
    if (result.rows.length === 0) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    const hashedPassword = result.rows[0].password;
    console.log('Hash no banco:', hashedPassword.substring(0, 20) + '...');
    
    // Testar senha
    const isValid = await bcrypt.compare(plainPassword, hashedPassword);
    console.log('Senha "Chorst@2025" é válida:', isValid ? '✅ SIM' : '❌ NÃO');
    
    // Gerar novo hash para comparação
    const newHash = await bcrypt.hash(plainPassword, 12);
    console.log('Novo hash gerado:', newHash.substring(0, 20) + '...');
    
  } catch (error) {
    console.error('Erro:', error.message);
  } finally {
    await client.end();
  }
}

testPassword();