const fs = require('fs');

const backupFile = process.argv[2];
const oldUserId = process.argv[3];
const newUserId = process.argv[4];

console.log('Corrigindo IDs de usuário no backup...');
console.log(`De: ${oldUserId}`);
console.log(`Para: ${newUserId}`);

const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));

let totalFixed = 0;

backup.tables.forEach(table => {
  table.data.forEach(record => {
    if (record.userId === oldUserId) {
      record.userId = newUserId;
      totalFixed++;
    }
  });
});

const outputFile = backupFile.replace('.json', '-fixed.json');
fs.writeFileSync(outputFile, JSON.stringify(backup, null, 2));

console.log(`✅ ${totalFixed} registros corrigidos`);
console.log(`Arquivo salvo: ${outputFile}`);
