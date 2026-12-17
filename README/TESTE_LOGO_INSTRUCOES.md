# 🧪 Instruções de Teste - Logo na Sidebar

## Pré-requisitos
- Servidor rodando em `http://localhost:3003`
- Usuário: `chorstconsult@gmail.com`
- Senha: `Chorst@2025`

## Passos de Teste

### 1. Fazer Login
1. Acesse `http://localhost:3003`
2. Faça login com as credenciais acima
3. Você deve ser redirecionado para o dashboard

### 2. Acessar Personalização
1. Clique em "Configurações" no rodapé da sidebar (lateral esquerda)
2. Procure por "Personalização" ou acesse diretamente: `http://localhost:3003/settings/personalization`

### 3. Fazer Upload do Logo
1. Na página de Personalização, clique em "Trocar Imagem"
2. Selecione uma imagem (PNG, SVG ou JPEG)
3. Recomendado: 120x120px com fundo transparente
4. Você deve ver a imagem na pré-visualização

### 4. Salvar Configurações
1. Clique em "Salvar Configurações"
2. Você deve ver a mensagem "Configurações salvas com sucesso"
3. Abra o console do navegador (F12) e procure por:
   - `💾 BrandingCustomization: Salvando branding:`
   - `📢 BrandingCustomization: Disparando evento branding-updated`

### 5. Verificar Sidebar
1. Olhe para a sidebar (lateral esquerda)
2. **ESPERADO**: O logo deve aparecer no topo da sidebar
3. **ESPERADO**: O texto "Finanças Zen" deve estar REMOVIDO
4. Abra o console (F12) e procure por:
   - `✅ AppSidebar: Branding carregado:`
   - `🔄 AppSidebar: Evento branding-updated recebido`

### 6. Testar Persistência
1. Recarregue a página (F5)
2. O logo deve continuar aparecendo na sidebar
3. Abra o console e procure por:
   - `✅ AppSidebar: Branding carregado:` (ao carregar a página)

### 7. Remover Logo
1. Volte para `/settings/personalization`
2. Clique em "Remover Logo"
3. Clique em "Salvar Configurações"
4. A sidebar deve voltar a mostrar "Finanças Zen"

## Verificações no Console (F12)

### Esperado ao salvar:
```
💾 BrandingCustomization: Salvando branding: {logoUrl: "data:image/png;base64...", companyName: "Minha Empresa"}
📢 BrandingCustomization: Disparando evento branding-updated
✅ AppSidebar: Branding carregado: {logoUrl: "data:image/png;base64...", companyName: "Minha Empresa"}
🔄 AppSidebar: Evento branding-updated recebido
```

### Verificar localStorage:
```javascript
// No console, execute:
JSON.parse(localStorage.getItem('branding-settings'))
// Deve retornar: {logoUrl: "data:image/png;base64...", companyName: "Minha Empresa"}
```

## Possíveis Problemas

### Logo não aparece na sidebar
1. Verifique o console para erros
2. Verifique se o localStorage tem os dados: `localStorage.getItem('branding-settings')`
3. Verifique se o evento está sendo disparado
4. Tente recarregar a página

### "Finanças Zen" ainda aparece
1. Verifique se o logo foi salvo corretamente
2. Verifique se o estado do componente foi atualizado
3. Tente limpar o localStorage e salvar novamente

### Imagem não carrega
1. Verifique o tamanho do arquivo (máximo 2MB)
2. Verifique o formato (PNG, SVG ou JPEG)
3. Verifique se a imagem é válida

## Teste Rápido com HTML

Abra `test-logo-sidebar.html` no navegador para testar:
1. Geração de logo de teste
2. Salvamento no localStorage
3. Simulação da sidebar
4. Disparo de eventos

## Após Testes Bem-Sucedidos

1. Fazer commit das mudanças
2. Fazer deploy para Vercel
3. Testar em produção

```bash
git add .
git commit -m "Fix: Logo aparece na sidebar removendo 'Finanças Zen'"
git push
```
