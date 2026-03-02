# ⚡ Quick Start - Migração para Novo Servidor

**Tempo estimado:** 15-20 minutos (com acesso SSH ao novo servidor)

---

## 🚀 Migração em 5 Passos

### 1️⃣ Clonar Repositório (2 min)

```bash
# No novo servidor KVM
git clone https://github.com/Chorst09/financaskvm.git /root/financaskvm
cd /root/financaskvm
```

### 2️⃣ Configurar Ambiente (3 min)

```bash
# Copiar template
cp .env.production.example .env.production

# Editar com credenciais reais
nano .env.production

# Proteger arquivo
chmod 600 .env.production
```

**Variáveis essenciais a preencher:**
- `DATABASE_URL` - String de conexão PostgreSQL
- `NEXTAUTH_URL` - URL do servidor (ex: http://[IP]:3000)
- `NEXTAUTH_SECRET` - Gerar com: `openssl rand -base64 32`

### 3️⃣ Deploy Automático (10 min)

```bash
# Tornar script executável
chmod +x deploy-new-server.sh

# Executar deploy
./deploy-new-server.sh
```

O script fará automaticamente:
- ✅ Instalar dependências
- ✅ Configurar banco de dados
- ✅ Build da aplicação
- ✅ Iniciar com PM2
- ✅ Verificar saúde

### 4️⃣ Configurar SSL (5 min - Opcional)

```bash
# Tornar script executável
chmod +x setup-ssl.sh

# Configurar SSL
./setup-ssl.sh seu-dominio.com seu-email@example.com
```

### 5️⃣ Configurar Backup Automático (2 min)

```bash
# Tornar script executável
chmod +x backup-database.sh

# Adicionar ao crontab (backup diário às 2 da manhã)
(crontab -l 2>/dev/null; echo "0 2 * * * /root/financaskvm/backup-database.sh") | crontab -
```

---

## ✅ Validação Rápida

```bash
# Verificar se aplicação está rodando
pm2 status

# Testar acesso local
curl http://localhost:3000

# Ver logs
pm2 logs financaskvm --lines 20

# Verificar banco de dados
psql $DATABASE_URL -c "SELECT 1"
```

---

## 🔧 GitHub Actions (CI/CD Automático)

Para deploy automático ao fazer push para `main`:

1. Ir para: `https://github.com/Chorst09/financaskvm/settings/secrets/actions`

2. Adicionar 3 secrets:
   - `KVM_HOST` = IP do novo servidor
   - `KVM_USER` = Usuário SSH (ex: root)
   - `KVM_SSH_KEY` = Chave privada SSH

3. Pronto! Próximos pushes farão deploy automático

---

## 📋 Documentação Completa

Para instruções detalhadas, consulte:

- **MIGRATION_GUIDE.md** - Guia passo a passo completo
- **MIGRATION_CHECKLIST.md** - Checklist de validação
- **TROUBLESHOOTING.md** - Soluções de problemas
- **README.md** - Documentação do projeto

---

## 🆘 Problemas Comuns

### Erro: "ChunkLoadError"
```bash
rm -rf .next
npm run build
pm2 restart financaskvm
```

### Erro: "Database connection failed"
```bash
# Verificar string de conexão
echo $DATABASE_URL

# Testar conexão
psql $DATABASE_URL -c "SELECT 1"
```

### Porta 3000 em uso
```bash
lsof -i :3000
kill -9 [PID]
pm2 restart financaskvm
```

---

## 📞 Suporte

Se algo der errado:

1. Verificar logs: `pm2 logs financaskvm`
2. Consultar `TROUBLESHOOTING.md`
3. Verificar variáveis: `env | grep -E "DATABASE|NEXTAUTH"`

---

**Pronto para migrar? Comece pelo Passo 1! 🚀**
