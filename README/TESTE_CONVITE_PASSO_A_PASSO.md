# Teste do Fluxo de Convite - Passo a Passo

## ✅ Correções Aplicadas

O sistema foi corrigido para que usuários convidados:
- **NÃO** precisem escolher plano (trial ou pago)
- **NÃO** precisem de aprovação do admin
- **NÃO** tenham família própria criada
- **HERDEM** a licença da família que os convidou
- **VEJAM** os mesmos dados da família (compartilhamento real)

---

## 🧪 Teste Rápido (5 minutos)

### Preparação
1. Abra o sistema em `http://localhost:3003`
2. Faça login com sua conta principal
3. Tenha um email de teste pronto (pode ser Gmail com `+teste`, ex: `seuemail+teste@gmail.com`)

### Passo 1: Enviar Convite
1. Vá em **Configurações** (ícone de engrenagem no menu lateral)
2. Clique em **Compartilhamento de Acesso**
3. Preencha:
   - **Email**: `seuemail+teste@gmail.com`
   - **Papel**: Escolha "Membro" (pode editar dados)
4. Clique em **Enviar Convite**
5. **COPIE O LINK** que aparece na tela (ex: `http://localhost:3003/families/accept-invite/abc123`)

### Passo 2: Aceitar Convite (Navegador Anônimo)
1. Abra uma **janela anônima** (Cmd+Shift+N no Chrome/Safari)
2. Cole o link do convite
3. **VERIFIQUE**:
   - ✅ Deve mostrar: "🎉 Você foi convidado! Preencha seus dados para aceitar o convite."
   - ✅ Deve mostrar caixa azul: "Convite Especial: Você não precisa escolher plano..."
   - ✅ **NÃO** deve mostrar "Passo 1 → Passo 2" (seleção de plano)
   - ✅ Botão deve dizer: "Criar Conta e Aceitar Convite"

### Passo 3: Criar Conta
1. Preencha os dados:
   - **Nome**: Teste Convite
   - **Email**: `seuemail+teste@gmail.com`
   - **Senha**: `123456`
   - **Confirmar Senha**: `123456`
2. Clique em **Criar Conta e Aceitar Convite**
3. **VERIFIQUE**:
   - ✅ Deve mostrar toast: "Conta criada! Faça login para aceitar o convite."
   - ✅ Deve redirecionar para página de login

### Passo 4: Fazer Login
1. Na página de login, preencha:
   - **Email**: `seuemail+teste@gmail.com`
   - **Senha**: `123456`
2. Clique em **Entrar**
3. **VERIFIQUE**:
   - ✅ Deve redirecionar automaticamente para página de aceitar convite
   - ✅ Deve mostrar detalhes do convite (quem convidou, nome da família, seu papel)

### Passo 5: Aceitar Convite
1. Clique em **Aceitar Convite**
2. **VERIFIQUE**:
   - ✅ Deve mostrar toast: "Convite aceito! Você agora faz parte de [Nome da Família]"
   - ✅ Deve redirecionar para dashboard após 2 segundos

### Passo 6: Verificar Compartilhamento
1. No dashboard do usuário convidado, **VERIFIQUE**:
   - ✅ Deve ver as mesmas transações do usuário que convidou
   - ✅ Deve ver as mesmas contas bancárias
   - ✅ Deve ver os mesmos cartões de crédito
   - ✅ Deve ver o mesmo saldo total

2. **Teste de Edição**:
   - Crie uma nova transação no usuário convidado
   - Volte para a janela normal (usuário principal)
   - Atualize a página
   - **VERIFIQUE**: ✅ Deve ver a transação criada pelo convidado

---

## 🐛 Problemas Esperados vs. Resolvidos

### ❌ ANTES (Problema)
- Usuário convidado via para signup
- Signup pedia para escolher plano (30 dias trial ou pago)
- Usuário ficava confuso: "Por que preciso escolher plano se fui convidado?"
- Após criar conta, não via dados compartilhados

### ✅ AGORA (Resolvido)
- Usuário convidado vai para signup especial
- Signup mostra mensagem clara: "Você foi convidado!"
- **NÃO** pede para escolher plano
- Após criar conta e fazer login, aceita convite automaticamente
- Vê dados compartilhados imediatamente

---

## 📊 Verificações no Banco de Dados

Se quiser verificar no banco (opcional):

```sql
-- Ver usuário convidado
SELECT id, name, email, status, "licenseStatus", "trialEndsAt"
FROM users
WHERE email = 'seuemail+teste@gmail.com';

-- Deve retornar:
-- status: 'active' (não 'pending')
-- licenseStatus: 'active' (não 'trial')
-- trialEndsAt: null (não tem trial)

-- Ver membros da família
SELECT fm.role, u.name, u.email
FROM family_members fm
JOIN users u ON fm."userId" = u.id
WHERE fm."familyId" = (
  SELECT "familyId" FROM family_members WHERE "userId" = 'SEU_USER_ID'
);

-- Deve retornar 2 linhas:
-- 1. Você (owner)
-- 2. Usuário convidado (member)

-- Ver transações compartilhadas
SELECT t.description, t.amount, u.name as "createdBy"
FROM transactions t
JOIN users u ON t."userId" = u.id
WHERE t."familyId" = (
  SELECT "familyId" FROM family_members WHERE "userId" = 'SEU_USER_ID'
);

-- Deve retornar transações de ambos os usuários
```

---

## 🚨 O Que Fazer Se Algo Der Errado

### Problema: "Ainda pede para escolher plano"
**Solução:**
1. Limpe o cache do navegador (Cmd+Shift+R)
2. Verifique se o link do convite tem `inviteToken` na URL
3. Verifique se está usando navegador anônimo (sem sessão anterior)

### Problema: "Não vê dados compartilhados"
**Solução:**
1. Verifique se o convite foi aceito (deve aparecer na lista de membros)
2. Verifique se as transações têm `familyId` preenchido
3. Execute o script de migração se necessário:
   ```bash
   npm run ts-node scripts/migrate-to-family-system.ts
   ```

### Problema: "Erro ao aceitar convite"
**Solução:**
1. Verifique se o token não expirou (48h de validade)
2. Verifique se o email do convite corresponde ao email da conta criada
3. Verifique os logs do servidor para mais detalhes

---

## 📝 Checklist de Teste

- [ ] Convite enviado com sucesso
- [ ] Link do convite copiado
- [ ] Página de signup mostra mensagem de convite
- [ ] Página de signup NÃO mostra seleção de plano
- [ ] Botão diz "Criar Conta e Aceitar Convite"
- [ ] Conta criada com sucesso
- [ ] Redirecionado para login
- [ ] Login realizado com sucesso
- [ ] Redirecionado para aceitar convite
- [ ] Convite aceito com sucesso
- [ ] Dashboard mostra dados compartilhados
- [ ] Transação criada por convidado aparece para dono
- [ ] Transação criada por dono aparece para convidado

---

## 🎉 Sucesso!

Se todos os itens do checklist estão marcados, o sistema de compartilhamento está funcionando corretamente!

**Próximos passos:**
1. Testar com mais membros (3-4 pessoas)
2. Testar diferentes papéis (admin, member, viewer)
3. Testar revogar convite
4. Testar remover membro
5. Atualizar outras APIs para usar `familyId`
