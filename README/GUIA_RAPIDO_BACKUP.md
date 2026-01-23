# 🚀 Guia Rápido - Backup Local

## 📥 Como Fazer Backup

1. **Acesse a página de backup:**
   ```
   http://localhost:3000/backup
   ```

2. **Clique em "Baixar Backup Completo"**

3. **Arquivo será baixado automaticamente:**
   ```
   backup-financaszen-2026-01-23.json
   ```

4. **Guarde o arquivo em local seguro** (Google Drive, Dropbox, etc)

## 📤 Como Restaurar Backup

### Opção 1: Mesclar Dados (Padrão)

1. Acesse `/backup`
2. **NÃO** marque a opção "Limpar dados existentes"
3. Clique em "Selecionar Arquivo de Backup"
4. Escolha o arquivo `.json`
5. Aguarde a importação
6. Dados do backup serão **adicionados** aos existentes

### Opção 2: Substituir Tudo

1. Acesse `/backup`
2. **MARQUE** a opção "Limpar dados existentes"
3. Clique em "Selecionar Arquivo de Backup"
4. Escolha o arquivo `.json`
5. Aguarde a importação
6. Todos os dados atuais serão **removidos** e substituídos

## ⚠️ Importante

### Quando Mesclar
- ✅ Quer adicionar dados de outro backup
- ✅ Quer manter dados atuais
- ✅ Quer combinar múltiplos backups

### Quando Substituir
- ✅ Quer restaurar estado anterior
- ✅ Quer limpar tudo e começar do zero
- ✅ Quer migrar de outro sistema

## 🧪 Testar Sistema

### Via Interface Web
```
http://localhost:3000/test-backup-complete.html
```

### Via Script
```bash
npx tsx SCRIPTS/test-backup-system.ts
```

## 📊 O Que é Incluído

**16 Tabelas Completas:**
- Contas Bancárias
- Cartões de Crédito
- Categorias
- Transações
- Previsões
- Veículos
- Despesas de Veículos
- Manutenções Agendadas
- Investimentos
- Metas Financeiras
- Renovações
- Despesas de Renovação
- Fornecedores
- Materiais
- Rotas Simuladas
- Viagens

## 💡 Dicas

1. **Faça backup regularmente** (semanal ou mensal)
2. **Guarde múltiplas versões** (não sobrescreva o anterior)
3. **Teste a restauração** periodicamente
4. **Mantenha backups em local seguro**
5. **Use nomes descritivos** nos arquivos

## 🔍 Validar Backup

Antes de confiar em um backup, valide-o:

1. Acesse `/test-backup-complete.html`
2. Use "Validar Estrutura do Backup"
3. Verifique se todas as 16 tabelas estão presentes
4. Confira as contagens de registros

## ❓ Problemas Comuns

### "Arquivo de backup inválido"
- Verifique se é um arquivo JSON válido
- Verifique se tem a estrutura correta (metadata, stats, data)

### "Erro ao importar"
- Verifique sua conexão com o banco
- Verifique se está autenticado
- Veja o console do navegador para detalhes

### "Alguns itens não foram importados"
- Normal se houver conflitos (ex: IDs duplicados)
- Veja as estatísticas para saber quantos foram importados
- Erros individuais são logados no console

## 📞 Suporte

Para mais informações, consulte:
- `README/SISTEMA_BACKUP_COMPLETO.md` - Documentação técnica completa
- `README/BACKUP_LOCAL_REVISADO.md` - Detalhes da implementação
