# 🔧 Troubleshooting Coolify 502 Error

## Data: 11 de Fevereiro de 2026
## Problema: 502 Bad Gateway no Coolify

---

## 🔍 Diagnóstico

O erro 502 Bad Gateway no Coolify geralmente indica que:
1. O container não está rodando
2. O container está rodando mas não responde na porta correta
3. Há um problema com as variáveis de ambiente
4. O build falhou mas o Coolify não detectou

---

## ✅ Servidor KVM - FUNCIONANDO

O servidor KVM está funcionando perfeitamente:
- URL: http://financaskvm.72.60.195.200.sslip.io:3000
- Status: HTTP 200 OK
- Health Check: ✅ Passou
- Deploy: ✅ Concluído com sucesso

---

## 🔧 Passos para Corrigir Coolify

### 1. Acessar Coolify Dashboard
```
https://seu-coolify-url.com
```

### 2. Verificar Logs do Container
1. Ir para o projeto "Financas Zen" (ou nome do seu projeto)
2. Clicar em "Logs"
3. Verificar se há erros de:
   - Build
   - Runtime
   - Variáveis de ambiente
   - Conexão com banco de dados

### 3. Verificar Variáveis de Ambiente
Certifique-se de que as seguintes variáveis estão configuradas:

```env
DATABASE_URL=postgresql://...
NEXTAUTH_URL=https://seu-dominio.com
NEXTAUTH_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
RESEND_API_KEY=...
```

### 4. Verificar Configuração do Build

#### Dockerfile
O Coolify deve usar o Dockerfile na raiz do projeto:
- ✅ Dockerfile existe
- ✅ Multi-stage build configurado
- ✅ Porta 3000 exposta

#### Build Command (se não usar Dockerfile)
```bash
npm ci --legacy-peer-deps
npx prisma generate
npm run build
```

#### Start Command
```bash
npm start
```

### 5. Verificar Porta
- Porta do container: 3000
- Porta exposta: Verificar no Coolify (geralmente 80 ou 443)

### 6. Forçar Rebuild
1. No Coolify, ir para o projeto
2. Clicar em "Redeploy"
3. Marcar "Force Rebuild"
4. Aguardar conclusão

### 7. Verificar Health Check
Se o Coolify tiver health check configurado:
- Endpoint: `/api/health`
- Método: GET
- Status esperado: 200

---

## 🐛 Problemas Comuns e Soluções

### Problema 1: DATABASE_URL não encontrada
**Solução**: Adicionar variável de ambiente no Coolify

### Problema 2: Build falha por falta de memória
**Solução**: Aumentar limite de memória no Coolify ou usar build em duas etapas

### Problema 3: Prisma não gera client
**Solução**: Adicionar `npx prisma generate` no build command

### Problema 4: Next.js não inicia
**Solução**: Verificar se `.next` foi gerado corretamente no build

### Problema 5: Porta incorreta
**Solução**: Verificar se `PORT=3000` está configurado

---

## 📋 Checklist de Verificação

- [ ] Variáveis de ambiente configuradas
- [ ] DATABASE_URL válida
- [ ] Build concluído sem erros
- [ ] Container está rodando
- [ ] Porta 3000 exposta
- [ ] Health check passa
- [ ] Logs não mostram erros

---

## 🔄 Alternativa: Usar Servidor KVM

Como o servidor KVM está funcionando perfeitamente, você pode:

1. **Usar apenas o KVM** (recomendado por enquanto)
   - URL: http://financaskvm.72.60.195.200.sslip.io:3000
   - Status: ✅ Funcionando

2. **Configurar domínio customizado no KVM**
   - Adicionar DNS apontando para 72.60.195.200
   - Configurar Nginx/Caddy como reverse proxy
   - Adicionar SSL com Let's Encrypt

3. **Debugar Coolify depois**
   - Verificar logs detalhados
   - Testar com projeto simples primeiro
   - Contatar suporte do Coolify se necessário

---

## 📞 Próximos Passos

### Imediato (Agora)
1. ✅ Servidor KVM funcionando
2. ✅ Deploy automático configurado
3. ✅ Health check passando

### Curto Prazo (Hoje/Amanhã)
1. [ ] Verificar logs do Coolify
2. [ ] Corrigir variáveis de ambiente
3. [ ] Forçar rebuild no Coolify

### Médio Prazo (Esta Semana)
1. [ ] Configurar domínio customizado
2. [ ] Adicionar SSL
3. [ ] Configurar backup automático

---

## 🎯 Recomendação

**Use o servidor KVM por enquanto**. Ele está funcionando perfeitamente e tem deploy automático configurado. O Coolify pode ser debugado depois sem pressa.

URL do servidor: http://financaskvm.72.60.195.200.sslip.io:3000

---

## 📝 Comandos Úteis

### Verificar status do servidor KVM via SSH
```bash
ssh root@72.60.195.200
pm2 status financaskvm
pm2 logs financaskvm --lines 50
```

### Testar health check
```bash
curl http://financaskvm.72.60.195.200.sslip.io:3000/api/health
```

### Ver logs em tempo real
```bash
ssh root@72.60.195.200
pm2 logs financaskvm
```
