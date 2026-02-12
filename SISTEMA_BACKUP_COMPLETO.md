# 📦 Sistema de Backup Completo - Finanças Zen

## 🎯 Visão Geral

O sistema possui **3 tipos de backup**:

1. **Backup JSON (Banco de Dados)** - Recomendado ✅
2. **Backup PostgreSQL (.dump)** - Técnico
3. **Backup Google Drive** - Automático (opcional)

---

## 1️⃣ Backup JSON (Banco de Dados)

### Como Funciona
- Exporta todos os dados do PostgreSQL para um arquivo JSON
- Mantém IDs originais e relacionamentos
- Pode ser restaurado em qualquer ambiente

### Como Fazer Backup

**Na Interface:**
1. Acesse: Configurações → Backup
2. Clique em "Backup Completo (Banco de Dados)"
3. Arquivo será baixado: `financas-zen-backup-YYYY-MM-DD-HH-MM-SS.json`

**Via API:**
```bash
curl -X GET http://72.60.195.200/api/backup/export \
  -H "Cookie: next-auth.session-token=SEU_TOKEN" \
  -o backup.json
```

### Como Restaurar Backup

**Na Interface:**
1. Acesse: Configurações → Backup
2. Clique em "Restaurar Backup"
3. Selecione o arquivo JSON
4. Escolha se quer limpar dados existentes
5. Clique em "Restaurar"

**Via API:**
```bash
curl -X POST http://72.60.195.200/api/backup/import \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=SEU_TOKEN" \
  -d @backup.json
```

### Dados Incluídos no Backup JSON

✅ Usuários  
✅ Contas Bancárias  
✅ Cartões de Crédito  
✅ Veículos  
✅ Despesas de Veículos  
✅ Transações  
✅ Categorias  
✅ Previsões  
✅ Investimentos  
✅ Metas Financeiras  
✅ Manutenções Agendadas  
✅ Renovações  
✅ Despesas de Renovação  
✅ Fornecedores  
✅ Materiais  
✅ Rotas Simuladas  
✅ Viagens  

---

## 2️⃣ Backup PostgreSQL (.dump)

### Como Funciona
- Backup nativo do PostgreSQL
- Formato binário compactado
- Mais rápido para grandes volumes

### Como Fazer Backup

**Manual (no servidor):**
```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Criar backup
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "/root/backups/postgres/backup_$(date +%Y%m%d_%H%M%S).dump"
```

**Automático (cron):**
```bash
# Já configurado! Roda todo dia às 3h da manhã
# Ver logs: cat /var/log/backup.log
```

### Como Restaurar Backup PostgreSQL

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Restaurar (CUIDADO: sobrescreve dados!)
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_restore -h 127.0.0.1 -U postgres -d postgres \
  -c -v /root/backups/postgres/backup_YYYYMMDD_HHMMSS.dump

# Reiniciar aplicação
pm2 restart financaskvm
```

---

## 3️⃣ Backup Google Drive (Opcional)

### Como Funciona
- Backup automático a cada mudança
- Armazenado na sua conta Google Drive
- Sincronização entre dispositivos

### Como Ativar
1. Acesse: Configurações → Backup
2. Clique em "Conectar Google Drive"
3. Autorize o acesso
4. Backups serão automáticos

---

## 🔄 Backup Automático no Servidor

### Configuração Atual

**Localização dos Backups:**
- PostgreSQL: `/root/backups/postgres/`
- Aplicação: `/root/backups/app/`

**Frequência:**
- Diariamente às 3h da manhã
- Mantém últimos 7 dias

**Script:**
```bash
/root/backup-financaskvm.sh
```

**Ver Logs:**
```bash
cat /var/log/backup.log
```

**Testar Backup Manual:**
```bash
/root/backup-financaskvm.sh
```

---

## 🆘 Recuperação de Desastres

### Cenário 1: Perdi dados recentes
```bash
# 1. Listar backups disponíveis
ls -lh /root/backups/postgres/

# 2. Restaurar o mais recente
LATEST=$(ls -t /root/backups/postgres/*.dump | head -1)
PGPASSWORD="..." pg_restore -h 127.0.0.1 -U postgres -d postgres -c -v "$LATEST"

# 3. Reiniciar
pm2 restart financaskvm
```

### Cenário 2: Servidor corrompido
```bash
# 1. No Mac, baixar backup JSON da interface
# 2. Reinstalar servidor
# 3. Restaurar via interface ou API
```

### Cenário 3: Migração para novo servidor
```bash
# 1. Fazer backup JSON no servidor antigo
# 2. Copiar para novo servidor
# 3. Restaurar via API
```

---

## 📊 Comparação dos Métodos

| Método | Velocidade | Facilidade | Portabilidade | Recomendado |
|--------|-----------|------------|---------------|-------------|
| JSON | Média | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ Sim |
| PostgreSQL | Rápida | ⭐⭐⭐ | ⭐⭐⭐ | Para técnicos |
| Google Drive | Automática | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Opcional |

---

## ✅ Recomendações

1. **Use Backup JSON** para backups manuais e migração
2. **Mantenha Backup PostgreSQL automático** rodando (já configurado)
3. **Google Drive** é opcional, útil para sincronização
4. **Faça backup antes** de qualquer mudança importante
5. **Teste a restauração** periodicamente

---

## 🔧 Manutenção

### Limpar Backups Antigos
```bash
# Manter apenas últimos 30 dias
find /root/backups/postgres -name "*.dump" -mtime +30 -delete
find /root/backups/app -name "*.tar.gz" -mtime +30 -delete
```

### Verificar Espaço em Disco
```bash
df -h /root/backups
du -sh /root/backups/*
```

### Copiar Backup para o Mac
```bash
# No Mac
scp root@72.60.195.200:/root/backups/postgres/backup_YYYYMMDD.dump ~/Downloads/
```

---

## 📞 Suporte

Se tiver problemas com backup/restauração:
1. Verifique os logs: `cat /var/log/backup.log`
2. Teste conexão com banco: `psql -h 127.0.0.1 -U postgres -d postgres`
3. Verifique espaço em disco: `df -h`
