# 💾 Guia de Backup - Finanças Zen

## 🎯 Por que fazer backup?

Proteja seus dados contra:
- ❌ Perda acidental de dados
- ❌ Problemas no navegador (localStorage)
- ❌ Mudança de dispositivo
- ❌ Erros no sistema

## 🚀 Como Fazer Backup

### Método 1: Interface Web (Recomendado)

1. Acesse: `https://www.financaszen.com.br/backup`
2. Clique em "Baixar Backup Completo"
3. Arquivo será baixado: `backup-financaszen-2026-01-13.json`
4. Guarde em local seguro (Google Drive, Dropbox, etc)

### Método 2: API Direta

```bash
# Fazer login primeiro, depois:
curl -o backup.json https://www.financaszen.com.br/api/backup/export
```

## 📦 O que está no Backup?

O arquivo JSON contém:

```json
{
  "metadata": {
    "exportDate": "2026-01-13T...",
    "userId": "cmk2t9dep00005eiuri6el19b",
    "userEmail": "chorstconsult@gmail.com",
    "version": "2.0"
  },
  "stats": {
    "bankAccounts": 3,
    "creditCards": 7,
    "vehicles": 1,
    "forecasts": 296,
    "transactions": 11,
    "vehicleExpenses": 17,
    "categories": 3
  },
  "data": {
    "bankAccounts": [...],
    "creditCards": [...],
    "vehicles": [...],
    "forecasts": [...],
    "transactions": [...],
    "vehicleExpenses": [...],
    "categories": [...]
  }
}
```

## 🔄 Como Restaurar Backup

### Opção 1: Interface Web

1. Acesse: `https://www.financaszen.com.br/migrate`
2. Clique em "Escolher arquivo"
3. Selecione seu arquivo de backup
4. Clique em "Restaurar Dados"
5. Aguarde a conclusão

### Opção 2: Copiar para LocalStorage

Após restaurar no banco:
1. Acesse: `https://www.financaszen.com.br/copy-data`
2. Clique em "Copiar Tudo"
3. Dados aparecerão na interface

## 📅 Frequência Recomendada

### Backup Semanal
- ✅ Toda segunda-feira
- ✅ Após adicionar muitos dados
- ✅ Antes de mudanças importantes

### Backup Mensal
- ✅ Primeiro dia do mês
- ✅ Guardar em local diferente
- ✅ Manter últimos 3 meses

## 🗂️ Organização de Backups

Sugestão de estrutura:

```
Google Drive/
└── Backups FinancasZen/
    ├── 2026/
    │   ├── 01-Janeiro/
    │   │   ├── backup-financaszen-2026-01-06.json
    │   │   ├── backup-financaszen-2026-01-13.json
    │   │   └── backup-financaszen-2026-01-20.json
    │   └── 02-Fevereiro/
    └── README.txt
```

## 🔒 Segurança

### ⚠️ IMPORTANTE:

Os backups contêm dados sensíveis:
- 💳 Informações de cartões
- 🏦 Contas bancárias
- 💰 Transações financeiras
- 🚗 Dados de veículos

### Recomendações:

1. **Não compartilhe** os arquivos de backup
2. **Criptografe** se possível (7-Zip com senha)
3. **Armazene** em serviços seguros (Google Drive, Dropbox)
4. **Não envie** por email ou WhatsApp
5. **Delete** backups muito antigos (> 6 meses)

## 🛠️ Automação (Opcional)

### Script para Backup Automático

Crie um arquivo `backup-automatico.sh`:

```bash
#!/bin/bash

# Configurações
URL="https://www.financaszen.com.br/api/backup/export"
BACKUP_DIR="$HOME/Backups/FinancasZen"
DATE=$(date +%Y-%m-%d)
FILENAME="backup-financaszen-$DATE.json"

# Criar diretório se não existir
mkdir -p "$BACKUP_DIR"

# Fazer backup (precisa estar logado no navegador)
echo "Fazendo backup..."
curl -o "$BACKUP_DIR/$FILENAME" "$URL"

echo "Backup salvo em: $BACKUP_DIR/$FILENAME"

# Manter apenas últimos 30 backups
cd "$BACKUP_DIR"
ls -t backup-*.json | tail -n +31 | xargs rm -f

echo "Backup concluído!"
```

### Agendar com Cron (macOS/Linux)

```bash
# Editar crontab
crontab -e

# Adicionar linha (backup toda segunda às 9h)
0 9 * * 1 /caminho/para/backup-automatico.sh
```

## 📱 Backup em Múltiplos Dispositivos

### Cenário: Usar em computador e celular

1. **Computador:**
   - Faça backup semanal
   - Guarde no Google Drive

2. **Celular:**
   - Acesse `/backup` no navegador
   - Baixe backup quando necessário
   - Ou acesse backup do Google Drive

3. **Sincronização:**
   - Dados no banco PostgreSQL são compartilhados
   - LocalStorage precisa ser copiado em cada dispositivo
   - Use `/copy-data` em cada dispositivo

## 🆘 Recuperação de Emergência

### Se perder todos os dados:

1. **Localizar último backup**
   - Verificar Google Drive
   - Verificar Downloads
   - Verificar email (se enviou)

2. **Restaurar no banco**
   - Acessar `/migrate`
   - Upload do arquivo
   - Aguardar restauração

3. **Copiar para localStorage**
   - Acessar `/copy-data`
   - Clicar em "Copiar Tudo"
   - Verificar dados

4. **Fazer novo backup**
   - Acessar `/backup`
   - Baixar backup atualizado

## ✅ Checklist de Backup

- [ ] Acessar `/backup`
- [ ] Baixar arquivo JSON
- [ ] Verificar tamanho do arquivo (> 10KB)
- [ ] Abrir arquivo e verificar dados
- [ ] Salvar no Google Drive
- [ ] Renomear com data clara
- [ ] Testar restauração (opcional)
- [ ] Agendar próximo backup

## 🔗 Links Úteis

- **Fazer Backup:** `/backup`
- **Restaurar Backup:** `/migrate`
- **Copiar para LocalStorage:** `/copy-data`
- **Verificar Dados:** `/vehicles`, `/forecasts`

---

**Lembre-se:** Um backup por semana mantém seus dados seguros! 💪
