# 🚀 INSTRUÇÕES DE DEPLOY

## Data: 10 de Fevereiro de 2026
## Status: PRONTO PARA DEPLOY

---

## 📋 Resumo das Mudanças

### Commits Realizados
1. ✅ `a2f4f0f` - feat: Add automatic recurring forecast update functionality
2. ✅ `2090ab1` - docs: Add production verification checklist
3. ✅ `d246e8c` - docs: Add executive summary for database audit
4. ✅ `1a55c37` - docs: Add critical fixes roadmap for database integrity
5. ✅ `2fcc24a` - fix: Critical database integrity improvements
6. ✅ `15c4eef` - fix: Improve light mode visibility for interest calculator
7. ✅ `38866ee` - fix: Improve light mode visibility for monthly analysis
8. ✅ `b7d0bbb` - fix: Improve light mode visibility for monthly analysis page

### Arquivos Modificados
- `src/hooks/useForecasts.ts` - Funcionalidade de atualização recorrente
- `src/app/api/transactions/route.ts` - Transações com integridade
- `src/app/api/backup/import/route.ts` - Backup com transações
- Múltiplos componentes de UI - Melhorias de modo claro

### Novos Arquivos de Documentação
- `DATABASE_INTEGRITY_AUDIT.md`
- `CRITICAL_FIXES_ROADMAP.md`
- `EXECUTIVE_SUMMARY_DATABASE_AUDIT.md`
- `PRODUCTION_VERIFICATION_CHECKLIST.md`
- `FORECAST_RECURRING_UPDATE_FEATURE.md`

---

## 🔧 DEPLOY NO COOLIFY

### Pré-requisitos
- [ ] Acesso ao Coolify
- [ ] Credenciais do GitHub
- [ ] Variáveis de ambiente configuradas

### Passos

#### 1. Acessar Coolify
```bash
# Abrir Coolify no navegador
https://coolify.seu-dominio.com
```

#### 2. Selecionar Projeto
- Clique em "Financas Zen" ou seu projeto
- Vá para "Deployments"

#### 3. Configurar Deploy
```
Source: GitHub
Repository: Chorst09/financaskvm
Branch: main
```

#### 4. Iniciar Deploy
- Clique em "Deploy"
- Aguarde a conclusão (5-10 minutos)
- Verifique os logs

#### 5. Verificar Status
```bash
# Verificar se a aplicação está rodando
curl https://seu-dominio.com/api/health
```

---

## 🖥️ DEPLOY NO SERVIDOR KVM

### Pré-requisitos
- [ ] Acesso SSH ao servidor
- [ ] Docker instalado
- [ ] Git instalado

### Passos

#### 1. Conectar ao Servidor
```bash
ssh usuario@seu-servidor-ip
```

#### 2. Navegar para o Diretório do Projeto
```bash
cd /path/to/financaskvm
```

#### 3. Atualizar Código
```bash
git fetch origin
git checkout main
git pull origin main
```

#### 4. Instalar Dependências
```bash
npm install
```

#### 5. Build da Aplicação
```bash
npm run build
```

#### 6. Reiniciar Serviço
```bash
# Se usando PM2
pm2 restart financaskvm

# Se usando Docker
docker-compose down
docker-compose up -d

# Se usando systemd
sudo systemctl restart financaskvm
```

#### 7. Verificar Status
```bash
# Verificar se está rodando
curl http://localhost:3000/api/health

# Ver logs
pm2 logs financaskvm
# ou
docker-compose logs -f
# ou
sudo journalctl -u financaskvm -f
```

---

## ✅ VERIFICAÇÕES PÓS-DEPLOY

### 1. Verificar Aplicação
```bash
# Acessar a aplicação
https://seu-dominio.com

# Fazer login
# Verificar se dashboard carrega
# Verificar se previsões funcionam
```

### 2. Testar Funcionalidades Novas

#### Teste 1: Atualização Recorrente de Previsões
1. Ir para Previsões
2. Criar uma previsão recorrente (ex: Salário)
3. Editar a data de vencimento
4. Verificar se os meses seguintes foram atualizados
5. ✅ Esperado: Todos os meses futuros com nova data

#### Teste 2: Modo Claro
1. Ir para Settings → Tema
2. Selecionar "Light Mode"
3. Verificar:
   - Calculadora de Juros (Resultado da Análise e Simulação)
   - Veículos (Barra de menus)
   - Análise Mensal (Componentes)
4. ✅ Esperado: Textos visíveis, cores apropriadas

#### Teste 3: Integridade de Dados
1. Criar uma transação
2. Verificar se saldo foi atualizado
3. Fazer backup
4. Restaurar backup
5. ✅ Esperado: Todos os dados intactos

### 3. Monitorar Logs
```bash
# Verificar erros
tail -f /var/log/financaskvm/error.log

# Verificar requisições
tail -f /var/log/financaskvm/access.log
```

### 4. Verificar Banco de Dados
```bash
# Conectar ao banco
psql -U usuario -d financaskvm

# Verificar integridade
SELECT COUNT(*) FROM transactions;
SELECT COUNT(*) FROM forecast_items;
SELECT COUNT(*) FROM users;
```

---

## 🚨 ROLLBACK (Se Necessário)

### Rollback no Coolify
1. Ir para Deployments
2. Selecionar versão anterior
3. Clicar "Rollback"
4. Aguardar conclusão

### Rollback no Servidor
```bash
# Voltar para commit anterior
git revert HEAD
git push origin main

# Ou fazer checkout de versão específica
git checkout 180189b
git push origin main -f

# Reiniciar serviço
pm2 restart financaskvm
```

---

## 📊 CHECKLIST DE DEPLOY

### Antes do Deploy
- [ ] Todos os commits foram feitos
- [ ] Código foi testado localmente
- [ ] Não há erros de compilação
- [ ] Variáveis de ambiente estão configuradas
- [ ] Backup do banco foi feito

### Durante o Deploy
- [ ] Deploy iniciado com sucesso
- [ ] Logs não mostram erros críticos
- [ ] Aplicação está respondendo
- [ ] Banco de dados está acessível

### Depois do Deploy
- [ ] Aplicação carrega sem erros
- [ ] Funcionalidades novas funcionam
- [ ] Modo claro está visível
- [ ] Previsões recorrentes funcionam
- [ ] Dados estão íntegros
- [ ] Usuários podem fazer login
- [ ] Transações podem ser criadas

---

## 📞 SUPORTE

Se encontrar problemas durante o deploy:

1. **Erro de Compilação**
   - Verificar `npm run build` localmente
   - Verificar versão do Node.js
   - Limpar cache: `npm cache clean --force`

2. **Erro de Banco de Dados**
   - Verificar conexão
   - Verificar credenciais
   - Verificar migrations: `npm run prisma:migrate`

3. **Erro de Permissões**
   - Verificar permissões de arquivo
   - Verificar permissões de usuário
   - Verificar variáveis de ambiente

4. **Erro de Memória**
   - Aumentar limite de memória
   - Verificar processos em execução
   - Limpar cache

---

## 🎯 Próximos Passos

1. [ ] Deploy no Coolify
2. [ ] Deploy no Servidor KVM
3. [ ] Executar verificações pós-deploy
4. [ ] Monitorar por 24 horas
5. [ ] Notificar usuários sobre novas funcionalidades

---

## 📝 Notas Importantes

- ⚠️ **Backup**: Sempre fazer backup antes de deploy
- ⚠️ **Testes**: Testar em staging antes de produção
- ⚠️ **Comunicação**: Notificar usuários sobre downtime
- ⚠️ **Monitoramento**: Monitorar por erros após deploy

