# 🔧 Correções a Aplicar

## ✅ Problema 1: Cartões de Crédito

O código está correto! O problema é que o schema de validação na API está muito restritivo.

### Solução:
Atualizar `src/app/api/credit-cards/route.ts` para aceitar `closingDay` opcional.

---

## 🎨 Problema 2: Tema Azul Gradiente

Aplicar o tema azul do simulador em todo o sistema.

### Cores a usar:
```css
/* Gradiente principal */
from-blue-900 via-blue-600 to-blue-400

/* Fundo escuro */
bg-slate-900

/* Cards */
bg-blue-900/30

/* Texto */
text-blue-200
```

### Arquivos a modificar:
1. `tailwind.config.ts` - Cores personalizadas
2. `src/app/globals.css` - Tema global
3. `src/components/layout/sidebar.tsx` - Menu azul
4. `src/components/credit-cards/credit-card-form.tsx` - Card azul

---

Vou implementar agora!
