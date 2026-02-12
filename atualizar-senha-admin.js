const bcrypt = require('bcryptjs');

async function updatePassword() {
  const password = 'Chorst@2025';
  const hashedPassword = await bcrypt.hash(password, 10);
  
  console.log('Hash gerado:');
  console.log(hashedPassword);
  
  // SQL para atualizar
  console.log('\nSQL para executar:');
  console.log(`UPDATE users SET password = '${hashedPassword}' WHERE email = 'chorstconsult@gmail.com';`);
}

updatePassword();
