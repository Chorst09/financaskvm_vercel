# 🔍 Diagnóstico - Logo Não Aparece

## Passos para Diagnosticar

### 1. Verificar se o Logo foi Salvo
```javascript
// No console (F12), execute:
JSON.parse(localStorage.getItem('branding-settings'))

// Esperado:
{
  logoUrl: "data:image/png;base64,...",
  companyName: "Minha Empresa"
}

// Se retornar null ou undefined:
// ❌ O logo não foi salvo corretamente
```

### 2. Verificar Logs no Console
Abra o console (F12) e procure por:

**Ao salvar o logo:**
```
💾 BrandingCustomization: Salvando branding: {...}
📢 BrandingCustomization: Disparando evento branding-updated
✅ AppSidebar: Branding carregado: {...}
🔄 AppSidebar: Evento branding-updated recebido
```

**Se não ver esses logs:**
- ❌ O evento não está sendo disparado
- ❌ O AppSidebar não está escutando o evento
- ❌ Há um erro no código

### 3. Verificar Elemento HTML
```javascript
// No console, execute:
document.querySelector('img[alt="Logo"]')

// Se retornar null:
// ❌ A tag img não foi renderizada

// Se retornar um elemento:
// ✅ A tag img existe
// Verifique:
const img = document.querySelector('img[alt="Logo"]');
console.log('src:', img.src);
console.log('classe:', img.className);
console.log('visível:', img.offsetParent !== null);
```

### 4. Verificar "Finanças Zen"
```javascript
// No console, execute:
Array.from(document.querySelectorAll('h1')).find(el => 
  el.textContent.includes('Finanças Zen')
)

// Se retornar um elemento:
// ⚠️ "Finanças Zen" ainda está visível
// Deveria estar oculto quando logo está presente

// Se retornar null:
// ✅ "Finanças Zen" foi removido
```

### 5. Testar Evento Manualmente
```javascript
// No console, execute:
window.dispatchEvent(new Event('branding-updated'))

// Verifique se aparece no console:
// 🔄 AppSidebar: Evento branding-updated recebido
```

## Possíveis Problemas e Soluções

### Problema 1: Logo não foi salvo
**Sintomas:**
- localStorage vazio
- Nenhum log de "Salvando branding"

**Solução:**
1. Acesse `/settings/personalization`
2. Clique em "Trocar Imagem"
3. Selecione uma imagem
4. Clique em "Salvar Configurações"
5. Verifique console para erros

### Problema 2: Logo foi salvo mas não aparece
**Sintomas:**
- localStorage tem dados
- Nenhuma tag img no HTML
- "Finanças Zen" ainda aparece

**Solução:**
1. Recarregue a página (F5)
2. Limpe cache (Ctrl+Shift+Delete)
3. Verifique console para erros
4. Tente remover e salvar novamente

### Problema 3: Evento não está sendo disparado
**Sintomas:**
- Nenhum log "Disparando evento"
- Nenhum log "Evento branding-updated recebido"

**Solução:**
1. Verifique se o botão "Salvar Configurações" está funcionando
2. Verifique console para erros
3. Tente recarregar a página

### Problema 4: Imagem não carrega
**Sintomas:**
- Tag img existe mas está vazia
- Log "Erro ao carregar logo"

**Solução:**
1. Verifique tamanho do arquivo (máximo 2MB)
2. Verifique formato (PNG, SVG, JPEG)
3. Tente outra imagem
4. Verifique se o base64 é válido

## Script de Debug Automático

Execute no console:
```javascript
// Copie e cole no console (F12):
fetch('/debug-logo.js').then(r => r.text()).then(eval)
```

Ou execute manualmente:
```javascript
// 1. Verificar localStorage
console.log(JSON.parse(localStorage.getItem('branding-settings')))

// 2. Verificar elemento img
console.log(document.querySelector('img[alt="Logo"]'))

// 3. Verificar "Finanças Zen"
console.log(Array.from(document.querySelectorAll('h1')).find(el => el.textContent.includes('Finanças Zen')))

// 4. Testar evento
window.dispatchEvent(new Event('branding-updated'))
```

## Checklist de Verificação

- [ ] Logo foi salvo no localStorage
- [ ] localStorage tem `logoUrl` e `companyName`
- [ ] Elemento img existe no HTML
- [ ] Elemento img tem `src` com base64
- [ ] "Finanças Zen" foi removido
- [ ] Evento está sendo disparado
- [ ] AppSidebar está escutando o evento
- [ ] Não há erros no console

## Se Nada Funcionar

1. Limpe localStorage:
```javascript
localStorage.removeItem('branding-settings')
```

2. Recarregue a página:
```
F5
```

3. Tente novamente:
- Acesse `/settings/personalization`
- Faça upload de um logo
- Clique em "Salvar Configurações"
- Verifique a sidebar

4. Se ainda não funcionar:
- Abra console (F12)
- Copie todos os logs
- Verifique se há erros
- Tente em outro navegador

## Informações Úteis

- **Servidor**: http://localhost:3003
- **Página de Personalização**: http://localhost:3003/settings/personalization
- **Console**: F12 → Aba "Console"
- **localStorage**: F12 → Aba "Application" → localStorage
- **Elementos**: F12 → Aba "Elements" → Procure por `img[alt="Logo"]`

## Próximos Passos

Se o problema persistir:
1. Verifique o código em `src/components/layout/app-sidebar.tsx`
2. Verifique o código em `src/components/settings/branding-customization.tsx`
3. Verifique se há erros de compilação
4. Tente fazer rebuild: `npm run build`
5. Reinicie o servidor: `npm run dev`
