# Comandos para Configurar Usuários Admin no KVM

## 1. Conectar ao Servidor KVM
```bash
ssh root@72.60.195.200
```

## 2. Navegar para o Diretório da Aplicação
```bash
cd /var/www/financaskvm
```

## 3. Instalar Dependências (se necessário)
```bash
npm install tsx @types/node --save-dev
```

## 4. Executar Scripts de Usuários Admin

### Tornar carloshjlg@gmail.com admin:
```bash
npx tsx SCRIPTS/make-carlos-admin.ts
```

### Criar usuário chorstconsult@gmail.com como admin:
```bash
npx tsx SCRIPTS/create-chorst-admin.ts
```

## 5. Verificar Usuários Criados
```bash
npx tsx SCRIPTS/list-users.ts
```

## 6. Testar Login

### Opção 1: Via Browser
Acesse: `http://financas.72.60.195.200.sslip.io/auth/signin`

**Credenciais para carloshjlg@gmail.com:**
- Email: carloshjlg@gmail.com
- Senha: (usar a senha atual ou redefinir)

**Credenciais para chorstconsult@gmail.com:**
- Email: chorstconsult@gmail.com  
- Senha: Chorst@2025

### Opção 2: Testar via API
```bash
curl -X POST http://financas.72.60.195.200.sslip.io/api/auth/callback/credentials \
  -H "Content-Type: application/json" \
  -d '{
    "email": "chorstconsult@gmail.com",
    "password": "Chorst@2025"
  }'
```

## 7. Verificar Status da Aplicação
```bash
# Ver logs da aplicação
docker logs -f $(docker ps | grep financaskvm | awk '{print $1}')

# Verificar se aplicação está rodando
curl -I http://financas.72.60.195.200.sslip.io
```

## 8. Configurar Variáveis de Ambiente (se necessário)

### No Coolify, adicionar/verificar:
```env
DATABASE_URL=postgresql://postgres:SENHA@postgresql-database-skg0ocw4oko04gk888cws4g0:5432/postgres
NEXTAUTH_URL=http://financas.72.60.195.200.sslip.io
NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=
NODE_ENV=production
```

## 9. Reiniciar Aplicação (se necessário)
No painel do Coolify, clique em "Restart" ou use:
```bash
# Encontrar container da aplicação
docker ps | grep financaskvm

# Reiniciar container (substitua CONTAINER_ID)
docker restart CONTAINER_ID
```

## 10. Migrar Dados do Backup (opcional)
```bash
# Copiar backup para o servidor
scp Backup/financas-zen-backup-2026-01-26.json root@72.60.195.200:/var/www/financaskvm/

# Executar migração
npx tsx SCRIPTS/restore-backup-2026-01-26.ts
```

## Troubleshooting

### Se houver erro de conexão com banco:
```bash
# Verificar se PostgreSQL está rodando
docker ps | grep postgres

# Ver logs do PostgreSQL
docker logs postgresql-database-skg0ocw4oko04gk888cws4g0
```

### Se houver erro 404 ou 500:
```bash
# Verificar logs da aplicação
docker logs -f $(docker ps | grep financaskvm | awk '{print $1}')

# Verificar se build foi feito corretamente
ls -la /var/www/financaskvm/.next/
```

### Se NextAuth não funcionar:
1. Verificar se `NEXTAUTH_URL` está correto no Coolify
2. Verificar se `NEXTAUTH_SECRET` está definido
3. Reiniciar aplicação após mudanças nas variáveis

## URLs Importantes
- **Aplicação**: http://financas.72.60.195.200.sslip.io
- **Login**: http://financas.72.60.195.200.sslip.io/auth/signin
- **Dashboard**: http://financas.72.60.195.200.sslip.io/dashboard
- **Coolify**: http://72.60.195.200:8000