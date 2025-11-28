# 📍 Onde Gerar e Gerenciar Licenças

## 🎯 Resposta Rápida

### ✅ Para GERAR licenças:
**URL**: http://localhost:3003/admin/users

### ✅ Para GERENCIAR licenças:
**URL**: http://localhost:3003/admin/licenses

---

## 📋 Guia Visual Passo a Passo

### 1️⃣ GERAR NOVA LICENÇA

```
┌─────────────────────────────────────────────────────────────┐
│ PASSO 1: Acesse o Painel de Usuários                       │
│                                                             │
│ URL: http://localhost:3003/admin/users                     │
│                                                             │
│ No menu lateral, clique em:                                 │
│ 📊 Administração                                            │
│   └─> 👥 Gerenciar Usuários                                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 2: Encontre o Usuário                                │
│                                                             │
│ Você verá uma tabela com todos os usuários:                 │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ Nome     │ Email          │ Status │ Licença │ Ações  │  │
│ ├───────────────────────────────────────────────────────┤  │
│ │ João     │ joao@email.com │ Ativo  │ Trial   │ [...]  │  │
│ │ Maria    │ maria@email.com│ Ativo  │ Ativa   │ [...]  │  │
│ │ Pedro    │ pedro@email.com│Pendente│ Trial   │ [...]  │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ Use a busca ou filtros para encontrar o usuário            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 3: Clique no Botão "Licença"                         │
│                                                             │
│ Na coluna "Ações", você verá botões:                        │
│                                                             │
│ [Aprovar] [Suspender] [+ Licença]                          │
│                        ↑                                    │
│                   CLIQUE AQUI                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 4: Preencha o Formulário                             │
│                                                             │
│ Um modal vai abrir com o formulário:                        │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Criar Licença para João Silva                       │    │
│ │                                                      │    │
│ │ Plano: [Selecione um plano ▼]                       │    │
│ │        ├─ 30 Dias - R$ 29,90                        │    │
│ │        ├─ 12 Meses - R$ 299,90 ⭐                   │    │
│ │        ├─ 24 Meses - R$ 499,90                      │    │
│ │        └─ 36 Meses - R$ 699,90                      │    │
│ │                                                      │    │
│ │ Valor Pago (R$): [299.90]                           │    │
│ │                                                      │    │
│ │ Observações:                                         │    │
│ │ ┌────────────────────────────────────────────────┐  │    │
│ │ │ Pagamento via PIX em 28/11/2024                │  │    │
│ │ └────────────────────────────────────────────────┘  │    │
│ │                                                      │    │
│ │              [Criar Licença]                         │    │
│ └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 5: Clique em "Criar Licença"                         │
│                                                             │
│ ✅ Licença criada automaticamente!                          │
│ ✅ Chave gerada: FZ-A1B2-C3D4-E5F6                         │
│ ✅ Email enviado para o usuário                             │
│ ✅ Status atualizado para "active"                          │
└─────────────────────────────────────────────────────────────┘
```

---

### 2️⃣ GERENCIAR LICENÇAS EXISTENTES

```
┌─────────────────────────────────────────────────────────────┐
│ PASSO 1: Acesse o Painel de Licenças                       │
│                                                             │
│ URL: http://localhost:3003/admin/licenses                  │
│                                                             │
│ No menu lateral, clique em:                                 │
│ 📊 Administração                                            │
│   └─> 🔑 Licenças                                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 2: Visualize Todas as Licenças                       │
│                                                             │
│ Você verá:                                                  │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 📊 ESTATÍSTICAS                                      │    │
│ │                                                      │    │
│ │ Total: 15    Ativas: 12    Expiradas: 3            │    │
│ │ Receita Total: R$ 4.498,50                          │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 🔍 BUSCAR                                            │    │
│ │ [Buscar por usuário, email ou chave...]             │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 📋 LISTA DE LICENÇAS                                 │    │
│ │                                                      │    │
│ │ Usuário  │ Plano    │ Chave      │ Status │ Expira │    │
│ │──────────┼──────────┼────────────┼────────┼────────│    │
│ │ João     │ 12 Meses │ FZ-A1B2... │ Ativa  │28/11/25│    │
│ │ Maria    │ 24 Meses │ FZ-X9Y8... │ Ativa  │15/03/26│    │
│ │ Pedro    │ 30 Dias  │ FZ-M3N2... │Expirada│01/11/24│    │
│ └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PASSO 3: Use os Filtros e Busca                            │
│                                                             │
│ - Busque por nome do usuário                                │
│ - Busque por email                                          │
│ - Busque por chave de licença                               │
│ - Veja detalhes de cada licença                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Resumo das URLs

| Ação | URL | Descrição |
|------|-----|-----------|
| **Gerar Licença** | `/admin/users` | Clique em "Licença" no usuário |
| **Ver Todas Licenças** | `/admin/licenses` | Lista completa com busca |
| **Dashboard Admin** | `/admin` | Visão geral e estatísticas |
| **Aprovar Usuários** | `/admin/users` | Aprovar novos cadastros |

---

## 📱 Acesso Rápido pelo Menu

```
┌─────────────────────────────────────────┐
│ SIDEBAR (Menu Lateral)                  │
│                                         │
│ 🏠 Página Principal                     │
│ 📊 Dashboard                            │
│ 💳 Transações                           │
│ 📈 Previsões                            │
│ ...                                     │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ 📊 ADMINISTRAÇÃO                        │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│ 📊 Dashboard Admin    ← Estatísticas    │
│ 👥 Gerenciar Usuários ← GERAR LICENÇAS │
│ 🔑 Licenças          ← VER LICENÇAS    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 💡 Dicas Importantes

### Para Gerar Licença:
1. ✅ Vá em `/admin/users`
2. ✅ Encontre o usuário
3. ✅ Clique em "Licença"
4. ✅ Preencha o formulário
5. ✅ Pronto! Licença criada

### Para Ver Licenças:
1. ✅ Vá em `/admin/licenses`
2. ✅ Veja todas as licenças
3. ✅ Use busca para filtrar
4. ✅ Veja estatísticas de receita

### Para Aprovar Usuário:
1. ✅ Vá em `/admin/users`
2. ✅ Clique em "Aprovar"
3. ✅ Usuário ganha 7 dias de trial

---

## 🔄 Fluxo Completo

```
1. Novo usuário se registra
   ↓
2. Você acessa /admin/users
   ↓
3. Você clica em "Aprovar"
   ↓
4. Usuário tem 7 dias de trial
   ↓
5. Usuário decide comprar
   ↓
6. Você recebe o pagamento
   ↓
7. Você acessa /admin/users
   ↓
8. Você clica em "Licença" no usuário
   ↓
9. Você escolhe o plano e cria
   ↓
10. Licença gerada automaticamente!
    ↓
11. Você pode ver em /admin/licenses
```

---

## 📊 Exemplo Visual

### Tela de Gerenciar Usuários (`/admin/users`)

```
┌──────────────────────────────────────────────────────────────┐
│ Gerenciar Usuários                                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ [🔍 Buscar...] [Filtrar: Todos ▼]                           │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Nome    Email         Status  Licença  Ações          │  │
│ ├────────────────────────────────────────────────────────┤  │
│ │ João    joao@...      Ativo   Trial    [Suspender]    │  │
│ │                                        [+ Licença] ←── │  │
│ │                                                        │  │
│ │ Maria   maria@...     Ativo   Ativa    [Suspender]    │  │
│ │                                        [+ Licença]     │  │
│ │                                                        │  │
│ │ Pedro   pedro@...     Pendente Trial   [Aprovar]      │  │
│ │                                        [+ Licença]     │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Tela de Licenças (`/admin/licenses`)

```
┌──────────────────────────────────────────────────────────────┐
│ Gerenciar Licenças                                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                        │
│ │  15  │ │  12  │ │   3  │ │4.498 │                        │
│ │Total │ │Ativas│ │Expir.│ │Receita                        │
│ └──────┘ └──────┘ └──────┘ └──────┘                        │
│                                                              │
│ [🔍 Buscar por usuário, email ou chave...]                  │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Usuário  Plano     Chave        Status    Expira      │  │
│ ├────────────────────────────────────────────────────────┤  │
│ │ João     12 Meses  FZ-A1B2...   Ativa     28/11/2025  │  │
│ │ Maria    24 Meses  FZ-X9Y8...   Ativa     15/03/2026  │  │
│ │ Pedro    30 Dias   FZ-M3N2...   Expirada  01/11/2024  │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## ✅ Checklist Rápido

- [ ] Acesse http://localhost:3003
- [ ] Faça login como admin
- [ ] Clique em "Gerenciar Usuários" no menu
- [ ] Encontre um usuário
- [ ] Clique em "Licença"
- [ ] Preencha o formulário
- [ ] Clique em "Criar Licença"
- [ ] Veja a licença em "Licenças"

---

**Pronto! Agora você sabe exatamente onde gerar e gerenciar licenças!** 🎉
