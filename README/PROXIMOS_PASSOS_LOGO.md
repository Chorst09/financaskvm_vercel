# 📋 Próximos Passos - Diagnóstico do Logo

## O Que Fazer Agora

### 1. Recarregue o Servidor
O servidor já está rodando, mas vamos garantir que tem as mudanças mais recentes:

```bash
# Se o servidor estiver rodando, ele vai recompilar automaticamente
# Aguarde a mensagem: ✓ Compiled in XXms
```

### 2. Acesse a Página de Personalização
1. Abra: `http://localhost:3003/settings/personalization`
2. Você deve estar logado com: `chorstconsult@gmail.com` / `Chorst@2025`

### 3. Faça Upload de um Logo
1. Clique em "Trocar Imagem"
2. Selecione uma imagem (PNG, SVG ou JPEG)
3. Você deve ver a imagem na pré-visualização
4. Clique em "Salvar Configurações"

### 4. Verifique o Widget de Debug
No canto inferior direito da tela, você verá um widget preto com:

```
🔍 DEBUG LOGO
localStorage: ✅ ou ❌
img element: ✅ ou ❌
Finanças Zen: ✅ removido ou ❌ visível
evento: ✅ ou ❌
```

**Esperado:**
- localStorage: ✅
- img element: ✅
- Finanças Zen: ✅ removido
- evento: ✅

### 5. Abra o Console (F12)
Procure por logs com:
- ✅ (sucesso)
- ❌ (erro)
- 🔄 (evento)
- 💾 (salvando)
- 📢 (disparando evento)

### 6. Verifique a Sidebar
Olhe para a lateral esquerda:
- **Esperado**: Logo aparece no topo
- **Esperado**: "Finanças Zen" foi removido
- **Esperado**: Apenas o logo é visível

## Se o Logo Não Aparecer

### Passo 1: Verificar localStorage
No console (F12), execute:
```javascript
JSON.parse(localStorage.getItem('branding-settings'))
```

**Se retornar null:**
- ❌ O logo não foi salvo
- Tente salvar novamente

**Se retornar um objeto:**
- ✅ O logo foi salvo
- Vá para o Passo 2

### Passo 2: Verificar Elemento HTML
No console, execute:
```javascript
document.querySelector('img[alt="Logo"]')
```

**Se retornar null:**
- ❌ A tag img não foi renderizada
- Verifique se há erros no console
- Tente recarregar a página (F5)

**Se retornar um elemento:**
- ✅ A tag img existe
- Vá para o Passo 3

### Passo 3: Verificar "Finanças Zen"
No console, execute:
```javascript
Array.from(document.querySelectorAll('h1')).find(el => 
  el.textContent.includes('Finanças Zen')
)
```

**Se retornar um elemento:**
- ⚠️ "Finanças Zen" ainda está visível
- Deveria estar oculto quando logo está presente
- Verifique o código em `src/components/layout/app-sidebar.tsx`

**Se retornar null:**
- ✅ "Finanças Zen" foi removido
- Tudo está funcionando!

## Informações Importantes

### Arquivo Principal
- `src/components/layout/app-sidebar.tsx` - Renderiza o logo

### Arquivo de Salvamento
- `src/components/settings/branding-customization.tsx` - Salva o logo

### Arquivo de Debug
- `src/components/layout/logo-debug.tsx` - Widget de debug

### localStorage
- **Chave**: `branding-settings`
- **Valor**: JSON com `logoUrl` (base64) e `companyName`

## Possíveis Causas

### 1. Logo não foi salvo
- Verifique se clicou em "Salvar Configurações"
- Verifique se há erros no console
- Tente novamente

### 2. Evento não foi disparado
- Verifique se o botão "Salvar Configurações" está funcionando
- Procure por "Disparando evento" no console
- Tente recarregar a página

### 3. AppSidebar não recebeu o evento
- Procure por "Evento branding-updated recebido" no console
- Se não aparecer, o listener não está funcionando
- Tente recarregar a página

### 4. Imagem não renderiza
- Verifique tamanho (máximo 2MB)
- Verifique formato (PNG, SVG, JPEG)
- Tente outra imagem
- Procure por "Erro ao carregar logo" no console

## Teste Rápido

Se quiser testar sem fazer upload:

1. Abra o console (F12)
2. Execute:
```javascript
// Gerar logo de teste
const canvas = document.createElement('canvas');
canvas.width = 120;
canvas.height = 120;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#667eea';
ctx.fillRect(0, 0, 120, 120);
ctx.fillStyle = 'white';
ctx.font = 'bold 40px Arial';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('LOGO', 60, 60);

// Salvar no localStorage
const branding = {
  logoUrl: canvas.toDataURL('image/png'),
  companyName: 'Teste'
};
localStorage.setItem('branding-settings', JSON.stringify(branding));

// Disparar evento
window.dispatchEvent(new Event('branding-updated'));

// Recarregar
location.reload();
```

3. Verifique se o logo aparece na sidebar

## Próximos Passos

1. ✅ Código implementado
2. ✅ Build passou
3. ✅ Servidor rodando
4. ⏳ **Você está aqui**: Testar localmente
5. ⏳ Deploy para Vercel
6. ⏳ Testar em produção

## Dúvidas?

Se o logo ainda não aparecer:
1. Verifique todos os passos acima
2. Abra o console (F12)
3. Copie todos os logs
4. Verifique se há erros
5. Tente em outro navegador

---

**Servidor**: http://localhost:3003
**Página de Personalização**: http://localhost:3003/settings/personalization
**Console**: F12 → Aba "Console"
