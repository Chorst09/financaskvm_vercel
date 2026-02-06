const bcrypt = require('bcryptjs');

// Hash armazenado no banco
const storedHash = '$2a$10$Lmp7BN4A1SWwdSVjCBUPBeybJRHalpCTzhrGJI5wku/FON/8fTR4a';

// Senha que estamos tentando
const password = 'Chorst@2025';

console.log('Testando hash de senha...');
console.log('Senha:', password);
console.log('Hash:', storedHash);
console.log('');

bcrypt.compare(password, storedHash).then(result => {
  console.log('Resultado da comparação:', result);
  if (result) {
    console.log('✅ Senha CORRETA!');
  } else {
    console.log('❌ Senha INCORRETA!');
  }
  process.exit(result ? 0 : 1);
}).catch(err => {
  console.error('Erro ao comparar:', err);
  process.exit(1);
});
