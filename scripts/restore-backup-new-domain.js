// SCRIPT PARA RESTAURAR BACKUP NO NOVO DOMÍNIO
// Execute no console (F12) do novo domínio: financaszen.com.br

console.log('🔄 RESTAURANDO BACKUP NO NOVO DOMÍNIO');
console.log('=====================================\n');

function restoreBackup() {
  console.log('📁 INSTRUÇÕES PARA RESTAURAR:');
  console.log('1. Você deve ter o arquivo de backup baixado');
  console.log('2. Abra o arquivo em um editor de texto');
  console.log('3. Copie todo o conteúdo JSON');
  console.log('4. Execute a função restoreFromJson() abaixo\n');
  
  // Função para restaurar a partir do JSON
  window.restoreFromJson = function(backupJson) {
    try {
      console.log('🔄 Iniciando restauração...');
      
      let data;
      if (typeof backupJson === 'string') {
        data = JSON.parse(backupJson);
      } else {
        data = backupJson;
      }
      
      let restoredCount = 0;
      
      // Restaurar cada tipo de dado
      Object.entries(data).forEach(([key, value]) => {
        if (key.startsWith('financasZen') && Array.isArray(value)) {
          localStorage.setItem(key, JSON.stringify(value));
          restoredCount += value.length;
          console.log(`✅ ${key}: ${value.length} itens restaurados`);
        }
      });
      
      console.log(`\n🎉 RESTAURAÇÃO CONCLUÍDA!`);
      console.log(`📊 Total restaurado: ${restoredCount} itens`);
      console.log('🔄 Recarregue a página (F5) para ver os dados!');
      
      return { success: true, restoredCount };
      
    } catch (error) {
      console.error('❌ Erro na restauração:', error);
      return { success: false, error: error.message };
    }
  };
  
  // Função alternativa para upload de arquivo
  window.uploadBackupFile = function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          const content = e.target.result;
          const result = window.restoreFromJson(content);
          if (result.success) {
            console.log('✅ Arquivo restaurado com sucesso!');
          }
        };
        reader.readAsText(file);
      }
    };
    
    input.click();
  };
  
  console.log('📋 OPÇÕES DISPONÍVEIS:');
  console.log('');
  console.log('OPÇÃO 1 - Colar JSON manualmente:');
  console.log('restoreFromJson(SEU_JSON_AQUI)');
  console.log('');
  console.log('OPÇÃO 2 - Upload de arquivo:');
  console.log('uploadBackupFile()');
  console.log('');
}

// Executar instruções
restoreBackup();