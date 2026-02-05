# 🧪 Teste do Menu de Administração em Produção

## Instruções de Teste

### Passo 1: Acessar a Página de Debug
1. Acesse: http://financaskvm.72.60.195.200.sslip.io/admin/debug-session
2. Verifique se a sessão está carregando corretamente
3. **Importante**: Verifique o campo **Role** - deve estar como `admin`

### Passo 2: Verificar a Sessão
Na página de debug, você verá:
- **Status**: Deve ser `authenticated`
- **Role**: Deve ser `admin`
- **Email**: `chorstconsult@gmail.com`

### Passo 3: Atualizar Sessão (se necessário)
Se o Role não aparecer como `admin`:
1. Clique no botão "Atualizar Sessão"
2. Aguarde alguns segundos
3. Verifique novamente

### Passo 4: Acessar o Menu de Administração
1. Acesse: http://financaskvm.72.60.195.200.sslip.io/admin
2. Verifique se o menu aparece com 5 itens:
   - 👥 Gerenciar Usuários
   - 🔑 Gerenciar Licenças
   - 💳 Gestão de Planos
   - 💰 Gerenciar Pagamentos
   - ⚙️ Diagnóstico OAuth

### Passo 5: Testar Cada Item do Menu
1. Clique em cada item
2. Verifique se a página carrega corretamente
3. Verifique se os dados aparecem

---

## Credenciais de Teste

- **Email**: `chorstconsult@gmail.com`
- **Senha**: `Chorst@2025`

---

## URLs de Teste

| Página | URL |
|--------|-----|
| Debug Session | http://financaskvm.72.60.195.200.sslip.io/admin/debug-session |
| Admin Dashboard | http://financaskvm.72.60.195.200.sslip.io/admin |
| Gerenciar Usuários | http://financaskvm.72.60.195.200.sslip.io/admin/users |
| Gerenciar Licenças | http://financaskvm.72.60.195.200.sslip.io/admin/licenses |
| Gestão de Planos | http://financaskvm.72.60.195.200.sslip.io/admin/plans |
| Gerenciar Pagamentos | http://financaskvm.72.60.195.200.sslip.io/admin/payments |
| Diagnóstico OAuth | http://financaskvm.72.60.195.200.sslip.io/admin/diagnostics |

---

## Checklist de Teste

- [ ] Página de debug carrega
- [ ] Status da sessão é `authenticated`
- [ ] Role é `admin`
- [ ] Email é `chorstconsult@gmail.com`
- [ ] Menu aparece em `/admin`
- [ ] Todos os 5 itens estão visíveis
- [ ] Clique em cada item funciona
- [ ] Dados carregam corretamente

---

## Se Não Funcionar

1. **Verifique a sessão**: Acesse `/admin/debug-session`
2. **Limpe as sessões**: Execute `./pull-and-refresh.sh chorstconsult@gmail.com`
3. **Faça logout e login novamente**
4. **Verifique os logs**: `pm2 logs financaskvm`

---

**Data**: 2026-02-05
**Status**: 🧪 PRONTO PARA TESTE
