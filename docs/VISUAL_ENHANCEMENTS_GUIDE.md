# 🎨 Guia de Melhorias Visuais - Sistema Financeiro

Este documento descreve todas as melhorias visuais e animações implementadas no sistema.

## 📋 Índice

1. [Animações Disponíveis](#animações-disponíveis)
2. [Componentes Modernos](#componentes-modernos)
3. [Classes CSS Utilitárias](#classes-css-utilitárias)
4. [Exemplos de Uso](#exemplos-de-uso)
5. [Temas e Cores](#temas-e-cores)

---

## 🎬 Animações Disponíveis

### Animações de Entrada

#### Fade In
```tsx
<div className="animate-fade-in">Conteúdo</div>
```

#### Slide In (4 direções)
```tsx
<div className="animate-slide-in-left">Da esquerda</div>
<div className="animate-slide-in-right">Da direita</div>
<div className="animate-slide-in-top">De cima</div>
<div className="animate-slide-in-bottom">De baixo</div>
```

#### Bounce In
```tsx
<div className="animate-bounce-in">Bounce suave</div>
```

#### Zoom In
```tsx
<div className="animate-zoom-in">Zoom suave</div>
```

#### Rotate In
```tsx
<div className="animate-rotate-in">Rotação</div>
```

### Animações Contínuas

#### Glow (Brilho)
```tsx
<div className="animate-glow">Efeito de brilho</div>
```

#### Pulse Ring
```tsx
<div className="animate-pulse-ring">Pulso circular</div>
```

#### Float
```tsx
<div className="animate-float">Flutuação suave</div>
```

#### Gradient Animation
```tsx
<div className="bg-gradient-rainbow animate-gradient-x">Gradiente animado</div>
```

### Animações de Interação

#### Shake
```tsx
<button className="hover:animate-shake">Tremor ao hover</button>
```

#### Wiggle
```tsx
<button className="hover:animate-wiggle">Balanço ao hover</button>
```

#### Heartbeat
```tsx
<div className="animate-heartbeat">Batimento cardíaco</div>
```

---

## 🧩 Componentes Modernos

### ModernCard

Cartões com variantes visuais e efeitos de hover.

```tsx
import { ModernCard, ModernCardHeader, ModernCardTitle, ModernCardContent } from '@/components/ui/modern-card';

// Variantes disponíveis
<ModernCard variant="default">Padrão</ModernCard>
<ModernCard variant="gradient">Com gradiente</ModernCard>
<ModernCard variant="glass">Efeito vidro</ModernCard>
<ModernCard variant="neu">Neumorfismo</ModernCard>
<ModernCard variant="glow">Com brilho</ModernCard>

// Efeitos de hover
<ModernCard hover="lift">Levanta ao hover</ModernCard>
<ModernCard hover="glow">Brilha ao hover</ModernCard>
<ModernCard hover="scale">Escala ao hover</ModernCard>
<ModernCard hover="none">Sem efeito</ModernCard>

// Exemplo completo
<ModernCard variant="gradient" hover="lift">
  <ModernCardHeader>
    <ModernCardTitle>Título do Card</ModernCardTitle>
  </ModernCardHeader>
  <ModernCardContent>
    Conteúdo do card
  </ModernCardContent>
</ModernCard>
```

### ModernButton

Botões com animações e variantes visuais.

```tsx
import { ModernButton } from '@/components/ui/modern-button';

// Variantes
<ModernButton variant="default">Padrão</ModernButton>
<ModernButton variant="gradient">Gradiente</ModernButton>
<ModernButton variant="glow">Com brilho</ModernButton>
<ModernButton variant="3d">Efeito 3D</ModernButton>

// Tamanhos
<ModernButton size="sm">Pequeno</ModernButton>
<ModernButton size="default">Médio</ModernButton>
<ModernButton size="lg">Grande</ModernButton>
<ModernButton size="xl">Extra Grande</ModernButton>

// Animações
<ModernButton animation="pulse">Pulso</ModernButton>
<ModernButton animation="bounce">Bounce</ModernButton>
<ModernButton animation="wiggle">Balanço</ModernButton>
<ModernButton animation="glow">Brilho</ModernButton>
```

### Page Transitions

Transições suaves entre páginas.

```tsx
import { PageTransition, SlideIn, FadeIn, ScaleIn } from '@/components/ui/page-transition';

// Transição de página completa
<PageTransition>
  <div>Conteúdo da página</div>
</PageTransition>

// Slide com direção
<SlideIn direction="bottom" delay={0.2}>
  <div>Conteúdo</div>
</SlideIn>

// Fade simples
<FadeIn delay={0.3}>
  <div>Conteúdo</div>
</FadeIn>

// Scale
<ScaleIn delay={0.1}>
  <div>Conteúdo</div>
</ScaleIn>
```

### Stagger Animation

Anima múltiplos elementos em sequência.

```tsx
import { StaggerContainer, StaggerItem } from '@/components/ui/page-transition';

<StaggerContainer>
  <StaggerItem>Item 1</StaggerItem>
  <StaggerItem>Item 2</StaggerItem>
  <StaggerItem>Item 3</StaggerItem>
</StaggerContainer>
```

### Loading States

Estados de carregamento com skeleton.

```tsx
import { 
  Skeleton,
  CardSkeleton,
  TableSkeleton,
  StatCardSkeleton,
  ChartSkeleton,
  PageSkeleton,
  Spinner,
  LoadingOverlay,
  PulseLoader,
  DotsLoader
} from '@/components/ui/loading-states';

// Skeleton básico
<Skeleton className="h-4 w-full" />

// Skeletons pré-configurados
<CardSkeleton />
<TableSkeleton rows={5} />
<StatCardSkeleton />
<ChartSkeleton />
<PageSkeleton />

// Spinners
<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />

// Overlay de carregamento
<LoadingOverlay message="Carregando dados..." />

// Loaders alternativos
<PulseLoader />
<DotsLoader />
```

---

## 🎨 Classes CSS Utilitárias

### Cards Modernos

```css
.card-modern          /* Card com hover lift */
.card-gradient        /* Card com gradiente */
.card-hover-lift      /* Levanta ao hover */
.card-hover-glow      /* Brilha ao hover */
.card-interactive     /* Card clicável */
.glass-card           /* Efeito vidro */
.glass-card-dark      /* Vidro escuro */
.neu-card             /* Neumorfismo */
.neu-card-inset       /* Neumorfismo invertido */
```

### Botões Modernos

```css
.btn-gradient         /* Botão com gradiente */
.btn-glow             /* Botão com brilho */
.btn-3d               /* Botão com efeito 3D */
```

### Backgrounds com Gradiente

```css
.bg-gradient-primary    /* Gradiente primário */
.bg-gradient-success    /* Gradiente sucesso */
.bg-gradient-warning    /* Gradiente aviso */
.bg-gradient-danger     /* Gradiente perigo */
.bg-gradient-rainbow    /* Gradiente arco-íris */
```

### Texto com Efeitos

```css
.text-gradient-primary   /* Texto com gradiente primário */
.text-gradient-rainbow   /* Texto com gradiente arco-íris */
.text-shadow             /* Sombra de texto */
.text-shadow-lg          /* Sombra de texto grande */
.gradient-text           /* Texto com gradiente animado */
```

### Inputs Modernos

```css
.input-modern           /* Input com transições */
.input-glow             /* Input com brilho no focus */
```

### Badges

```css
.badge-modern           /* Badge com hover */
.badge-pulse            /* Badge com pulso */
```

### Status Colors

```css
.status-success         /* Verde de sucesso */
.status-warning         /* Amarelo de aviso */
.status-error           /* Vermelho de erro */
.status-info            /* Azul de informação */
```

### Transições

```css
.transition-smooth      /* Transição suave */
.transition-bounce      /* Transição com bounce */
```

### Hover Scale

```css
.hover-scale-sm         /* Escala pequena (105%) */
.hover-scale-md         /* Escala média (110%) */
.hover-scale-lg         /* Escala grande (125%) */
```

### Scrollbar Customizada

```css
.custom-scrollbar       /* Scrollbar estilizada */
.hide-scrollbar         /* Esconde scrollbar */
.smooth-scroll          /* Scroll suave */
```

### Delays de Animação

```css
.stagger-1              /* Delay de 0.1s */
.stagger-2              /* Delay de 0.2s */
.stagger-3              /* Delay de 0.3s */
.stagger-4              /* Delay de 0.4s */
.stagger-5              /* Delay de 0.5s */
```

### Texto Responsivo Fluido

```css
.text-fluid-sm          /* Texto pequeno fluido */
.text-fluid-base        /* Texto base fluido */
.text-fluid-lg          /* Texto grande fluido */
.text-fluid-xl          /* Texto extra grande fluido */
.text-fluid-2xl         /* Texto 2xl fluido */
.text-fluid-3xl         /* Texto 3xl fluido */
```

---

## 💡 Exemplos de Uso

### Dashboard Card com Animação

```tsx
<ModernCard 
  variant="gradient" 
  hover="lift"
  className="animate-slide-in-bottom stagger-1"
>
  <ModernCardHeader>
    <ModernCardTitle className="text-gradient-primary">
      Receitas do Mês
    </ModernCardTitle>
  </ModernCardHeader>
  <ModernCardContent>
    <div className="text-3xl font-bold">R$ 5.000,00</div>
    <div className="text-sm text-muted-foreground">
      +12% em relação ao mês anterior
    </div>
  </ModernCardContent>
</ModernCard>
```

### Botão de Ação Principal

```tsx
<ModernButton 
  variant="gradient" 
  size="lg"
  animation="glow"
  className="shadow-2xl"
>
  <Plus className="mr-2 h-5 w-5" />
  Nova Transação
</ModernButton>
```

### Lista com Stagger Animation

```tsx
<StaggerContainer className="space-y-4">
  {items.map((item, index) => (
    <StaggerItem key={item.id}>
      <ModernCard hover="lift" className="cursor-pointer">
        <ModernCardContent>
          {item.content}
        </ModernCardContent>
      </ModernCard>
    </StaggerItem>
  ))}
</StaggerContainer>
```

### Página com Loading State

```tsx
'use client';

import { useState, useEffect } from 'react';
import { PageSkeleton } from '@/components/ui/loading-states';
import { PageTransition } from '@/components/ui/page-transition';

export default function MyPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData().then(result => {
      setData(result);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <PageTransition>
      <div className="p-6 space-y-6">
        {/* Conteúdo da página */}
      </div>
    </PageTransition>
  );
}
```

### Card Interativo com Efeitos

```tsx
<ModernCard 
  variant="glass"
  hover="glow"
  className="cursor-pointer group"
  onClick={handleClick}
>
  <ModernCardHeader>
    <div className="flex items-center justify-between">
      <ModernCardTitle className="group-hover:text-primary transition-colors">
        Título
      </ModernCardTitle>
      <div className="group-hover:animate-wiggle">
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </ModernCardHeader>
  <ModernCardContent>
    <p className="text-muted-foreground">
      Conteúdo do card
    </p>
  </ModernCardContent>
</ModernCard>
```

---

## 🎨 Temas e Cores

### Variáveis CSS Disponíveis

O sistema usa variáveis CSS para cores que se adaptam ao tema claro/escuro:

```css
--background
--foreground
--primary
--primary-foreground
--secondary
--secondary-foreground
--accent
--accent-foreground
--destructive
--destructive-foreground
--success
--success-foreground
--warning
--warning-foreground
--info
--info-foreground
--muted
--muted-foreground
--border
--input
--ring
```

### Cores de Gráficos

```css
--chart-1 até --chart-10
```

### Usando as Cores

```tsx
// Com Tailwind
<div className="bg-primary text-primary-foreground">
  Conteúdo
</div>

// Com CSS inline
<div style={{ backgroundColor: 'hsl(var(--primary))' }}>
  Conteúdo
</div>
```

---

## 🚀 Dicas de Performance

1. **Use animações com moderação**: Muitas animações podem deixar a interface pesada
2. **Prefira `transform` e `opacity`**: São propriedades otimizadas para animação
3. **Use `will-change` com cuidado**: Apenas para elementos que realmente precisam
4. **Lazy load componentes pesados**: Use `React.lazy()` para componentes grandes
5. **Skeleton loading**: Sempre mostre feedback visual durante carregamento

---

## 📱 Responsividade

Todas as animações e componentes são responsivos e se adaptam a diferentes tamanhos de tela:

- **Mobile**: Animações mais sutis e rápidas
- **Tablet**: Animações balanceadas
- **Desktop**: Animações completas com todos os efeitos

---

## 🔧 Customização

### Modificar Duração de Animações

No `tailwind.config.js`:

```js
transitionDuration: {
  '400': '400ms',
  '600': '600ms',
  '800': '800ms',
}
```

### Adicionar Novas Animações

No `globals.css`:

```css
@keyframes minhaAnimacao {
  from { /* estado inicial */ }
  to { /* estado final */ }
}

.animate-minha-animacao {
  animation: minhaAnimacao 0.5s ease-out;
}
```

---

## 📚 Recursos Adicionais

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS Animations](https://tailwindcss.com/docs/animation)
- [CSS Animations Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations)

---

**Última atualização**: 10 de Fevereiro de 2026
