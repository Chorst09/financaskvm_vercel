# 🎨 Correções: Cartões de Crédito + Tema Azul Gradiente

## 📋 Problemas Identificados:

### 1. Cartões de Crédito não salvam
**Causa**: Incompatibilidade entre formulário e API
- Formulário envia: `bankName`, `cardFlag`, `creditLimit`, `dueDateDay`
- API espera: `name`, `cardNumber`, `limit`, `dueDay`, `closingDay`

### 2. Tema inconsistente
- Sistema usa preto/escuro
- Simulador usa azul gradiente bonito
- Precisa padronizar tudo com o azul

---

## ✅ Solução 1: Corrigir Salvamento de Cartões

Arquivos a modificar:
1. `src/app/credit-cards/page.tsx` - Ajustar chamada da API
2. `src/app/api/credit-cards/route.ts` - Aceitar ambos os formatos

---

## ✅ Solução 2: Aplicar Tema Azul Gradiente

### Cores do Simulador (referência):
```css
/* Gradiente azul principal */
background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%);

/* Azul escuro de fundo */
background: #0f172a;

/* Azul médio para cards */
background: rgba(30, 58, 138, 0.3);

/* Texto azul claro */
color: #93c5fd;
```

### Arquivos a modificar:
1. `tailwind.config.ts` - Adicionar cores personalizadas
2. `src/app/globals.css` - Aplicar tema global
3. `src/components/layout/sidebar.tsx` - Menu lateral azul
4. `src/components/ui/card.tsx` - Cards com gradiente azul
5. `src/components/credit-cards/*` - Cartões com tema azul

---

## 🚀 Implementação

Vou criar os arquivos corrigidos agora!
