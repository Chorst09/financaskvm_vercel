# 🚀 Guia Rápido - Menu de Administração

## Acesso Rápido

### URLs Principais
- Dashboard: `http://financaskvm.72.60.195.200.sslip.io/admin`
- Usuários: `http://financaskvm.72.60.195.200.sslip.io/admin/users`
- Licenças: `http://financaskvm.72.60.195.200.sslip.io/admin/licenses`
- Planos: `http://financaskvm.72.60.195.200.sslip.io/admin/plans`
- Pagamentos: `http://financaskvm.72.60.195.200.sslip.io/admin/payments`
- Diagnóstico: `http://financaskvm.72.60.195.200.sslip.io/admin/diagnostics`

---

## Menu de Administração (5 Itens)

| # | Item | Função | Ícone |
|---|------|--------|-------|
| 1 | Gerenciar Usuários | Criar, editar, deletar usuários | 👥 |
| 2 | Gerenciar Licenças | Gerenciar licenças e renovações | 🔑 |
| 3 | Gestão de Planos | CRUD de planos de licença | 💳 |
| 4 | Gerenciar Pagamentos | Visualizar e gerenciar pagamentos | 💰 |
| 5 | Diagnóstico OAuth | Verificar configurações | ⚙️ |

---

## Tarefas Comuns

### Criar Novo Usuário
1. Ir para `/admin/users`
2. Clicar em "Novo Usuário"
3. Preencher formulário
4. Clicar em "Criar"

### Gerenciar Licença
1. Ir para `/admin/licenses`
2. Selecionar licença
3. Editar ou renovar
4. Salvar alterações

### Criar Plano
1. Ir para `/admin/plans`
2. Clicar em "Novo Plano"
3. Preencher dados
4. Clicar em "Criar"

### Visualizar Pagamentos
1. Ir para `/admin/payments`
2. Ver lista de pagamentos
3. Filtrar por status
4. Exportar relatório (se disponível)

### Verificar Diagnóstico
1. Ir para `/admin/diagnostics`
2. Ver status de cada componente
3. Clicar em "Atualizar" se necessário
4. Verificar recomendações

---

## Atalhos de Teclado

- `Ctrl + K` - Abrir paleta de comandos (se implementado)
- `Ctrl + /` - Abrir ajuda (se implementado)

---

## Dicas Úteis

### Dashboard
- Mostra estatísticas em tempo real
- Gráficos de status de usuários e licenças
- Alertas de ações necessárias
- Cards de ações rápidas

### Filtros
- Filtrar por status
- Filtrar por data
- Buscar por nome/email
- Ordenar por coluna

### Exportação
- Exportar dados em CSV (se disponível)
- Exportar relatórios em PDF (se disponível)
- Copiar dados para clipboard

---

## Troubleshooting

### Erro: "Acesso negado"
- Verificar se usuário é admin
- Fazer logout e login novamente
- Verificar role no banco de dados

### Erro: "Página não encontrada"
- Verificar URL
- Verificar se página existe
- Fazer refresh da página

### Erro: "Erro ao carregar dados"
- Verificar conexão com internet
- Verificar se API está respondendo
- Verificar logs do servidor

### Diagnóstico mostra erro
- Verificar variáveis de ambiente
- Verificar conexão com banco de dados
- Verificar credenciais do Google OAuth

---

## Contato e Suporte

### Logs
```bash
pm2 logs financaskvm
```

### Status do Servidor
```bash
pm2 status financaskvm
```

### Reiniciar Aplicação
```bash
pm2 restart financaskvm
```

### Verificar Ambiente
Ir para `/admin/diagnostics` e clicar em "Atualizar"

---

## Documentação Completa

- `TABELAS_ADMINISTRACAO.md` - Estrutura de dados
- `STATUS_ADMIN_MENU_COMPLETO.md` - Status detalhado
- `RESUMO_FINAL_ADMIN_SISTEMA.md` - Resumo completo
- `VERIFICACAO_FINAL_ADMIN.md` - Checklist de verificação

---

**Última atualização**: 2026-02-05
**Versão**: 1.0.0
