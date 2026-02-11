'use client';

import { PageTransition, StaggerContainer, StaggerItem, SlideIn, FadeIn, ScaleIn } from '@/components/ui/page-transition';
import { ModernCard, ModernCardHeader, ModernCardTitle, ModernCardContent, ModernCardDescription } from '@/components/ui/modern-card';
import { ModernButton } from '@/components/ui/modern-button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner, PulseLoader, DotsLoader } from '@/components/ui/loading-states';
import { 
  Sparkles, 
  Zap, 
  Heart, 
  Star, 
  TrendingUp, 
  Rocket,
  Palette,
  Wand2
} from 'lucide-react';

export default function VisualDemoPage() {
  return (
    <PageTransition>
      <div className="w-full p-6 space-y-8">
        {/* Header */}
        <SlideIn direction="top">
          <div className="text-center space-y-4">
            <h1 className="text-fluid-3xl font-bold text-gradient-primary animate-gradient-x">
              🎨 Demonstração Visual
            </h1>
            <p className="text-fluid-base text-muted-foreground max-w-2xl mx-auto">
              Explore as novas animações, transições e componentes modernos do sistema
            </p>
          </div>
        </SlideIn>

        {/* Buttons Section */}
        <FadeIn delay={0.2}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Botões Modernos</h2>
            <div className="flex flex-wrap gap-4">
              <ModernButton variant="default">
                <Sparkles className="mr-2 h-4 w-4" />
                Padrão
              </ModernButton>
              <ModernButton variant="gradient">
                <Zap className="mr-2 h-4 w-4" />
                Gradiente
              </ModernButton>
              <ModernButton variant="glow">
                <Star className="mr-2 h-4 w-4" />
                Brilho
              </ModernButton>
              <ModernButton variant="3d">
                <Rocket className="mr-2 h-4 w-4" />
                3D
              </ModernButton>
              <ModernButton variant="outline" animation="wiggle">
                <Wand2 className="mr-2 h-4 w-4" />
                Wiggle
              </ModernButton>
              <ModernButton variant="secondary" animation="pulse">
                <Heart className="mr-2 h-4 w-4" />
                Pulse
              </ModernButton>
            </div>
          </div>
        </FadeIn>

        {/* Cards Section */}
        <ScaleIn delay={0.3}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Cards Modernos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <ModernCard variant="default" hover="lift">
                <ModernCardHeader>
                  <ModernCardTitle>Card Padrão</ModernCardTitle>
                  <ModernCardDescription>
                    Com efeito lift ao hover
                  </ModernCardDescription>
                </ModernCardHeader>
                <ModernCardContent>
                  <p className="text-sm text-muted-foreground">
                    Este card levanta suavemente quando você passa o mouse sobre ele.
                  </p>
                </ModernCardContent>
              </ModernCard>

              <ModernCard variant="gradient" hover="glow">
                <ModernCardHeader>
                  <ModernCardTitle className="text-gradient-primary">
                    Card Gradiente
                  </ModernCardTitle>
                  <ModernCardDescription>
                    Com efeito glow ao hover
                  </ModernCardDescription>
                </ModernCardHeader>
                <ModernCardContent>
                  <p className="text-sm text-muted-foreground">
                    Este card tem um gradiente sutil e brilha ao hover.
                  </p>
                </ModernCardContent>
              </ModernCard>

              <ModernCard variant="glass" hover="scale">
                <ModernCardHeader>
                  <ModernCardTitle>Card Vidro</ModernCardTitle>
                  <ModernCardDescription>
                    Efeito glassmorphism
                  </ModernCardDescription>
                </ModernCardHeader>
                <ModernCardContent>
                  <p className="text-sm text-muted-foreground">
                    Card com efeito de vidro fosco e escala ao hover.
                  </p>
                </ModernCardContent>
              </ModernCard>
            </div>
          </div>
        </ScaleIn>

        {/* Animations Section */}
        <SlideIn direction="left" delay={0.4}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Animações</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-fade-in">
                <div className="text-4xl mb-2">✨</div>
                <p className="text-sm font-medium">Fade In</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-bounce-in">
                <div className="text-4xl mb-2">🎯</div>
                <p className="text-sm font-medium">Bounce In</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-zoom-in">
                <div className="text-4xl mb-2">🔍</div>
                <p className="text-sm font-medium">Zoom In</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-rotate-in">
                <div className="text-4xl mb-2">🔄</div>
                <p className="text-sm font-medium">Rotate In</p>
              </div>
            </div>
          </div>
        </SlideIn>

        {/* Continuous Animations */}
        <SlideIn direction="right" delay={0.5}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Animações Contínuas</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-float">
                <div className="text-4xl mb-2">🎈</div>
                <p className="text-sm font-medium">Float</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-pulse-subtle">
                <div className="text-4xl mb-2">💓</div>
                <p className="text-sm font-medium">Pulse</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center animate-glow">
                <div className="text-4xl mb-2">✨</div>
                <p className="text-sm font-medium">Glow</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border text-center">
                <div className="text-4xl mb-2 animate-heartbeat">❤️</div>
                <p className="text-sm font-medium">Heartbeat</p>
              </div>
            </div>
          </div>
        </SlideIn>

        {/* Loaders Section */}
        <FadeIn delay={0.6}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Estados de Carregamento</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ModernCard>
                <ModernCardHeader>
                  <ModernCardTitle>Spinner</ModernCardTitle>
                </ModernCardHeader>
                <ModernCardContent className="flex justify-center py-8">
                  <Spinner size="lg" />
                </ModernCardContent>
              </ModernCard>

              <ModernCard>
                <ModernCardHeader>
                  <ModernCardTitle>Pulse Loader</ModernCardTitle>
                </ModernCardHeader>
                <ModernCardContent className="flex justify-center py-8">
                  <PulseLoader />
                </ModernCardContent>
              </ModernCard>

              <ModernCard>
                <ModernCardHeader>
                  <ModernCardTitle>Dots Loader</ModernCardTitle>
                </ModernCardHeader>
                <ModernCardContent className="flex justify-center py-8">
                  <DotsLoader />
                </ModernCardContent>
              </ModernCard>
            </div>
          </div>
        </FadeIn>

        {/* Skeleton Section */}
        <FadeIn delay={0.7}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Skeleton Loading</h2>
            <ModernCard>
              <ModernCardHeader>
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </ModernCardHeader>
              <ModernCardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </ModernCardContent>
            </ModernCard>
          </div>
        </FadeIn>

        {/* Stagger Animation */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Stagger Animation</h2>
          <StaggerContainer>
            {[1, 2, 3, 4].map((item) => (
              <StaggerItem key={item}>
                <ModernCard hover="lift" className="cursor-pointer">
                  <ModernCardContent className="flex items-center gap-4 p-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
                      {item}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Item {item}</h3>
                      <p className="text-sm text-muted-foreground">
                        Este item aparece em sequência
                      </p>
                    </div>
                    <TrendingUp className="h-5 w-5 text-success" />
                  </ModernCardContent>
                </ModernCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        {/* Gradient Backgrounds */}
        <FadeIn delay={0.8}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Backgrounds com Gradiente</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-primary text-white p-6 rounded-xl text-center">
                <p className="font-semibold">Primário</p>
              </div>
              <div className="bg-gradient-success text-white p-6 rounded-xl text-center">
                <p className="font-semibold">Sucesso</p>
              </div>
              <div className="bg-gradient-warning text-white p-6 rounded-xl text-center">
                <p className="font-semibold">Aviso</p>
              </div>
              <div className="bg-gradient-danger text-white p-6 rounded-xl text-center">
                <p className="font-semibold">Perigo</p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Animated Gradient */}
        <FadeIn delay={0.9}>
          <ModernCard className="bg-gradient-rainbow animate-gradient-xy text-white border-0">
            <ModernCardHeader>
              <ModernCardTitle className="text-white">
                Gradiente Animado
              </ModernCardTitle>
              <ModernCardDescription className="text-white/80">
                Este gradiente se move continuamente
              </ModernCardDescription>
            </ModernCardHeader>
            <ModernCardContent>
              <p className="text-white/90">
                Perfeito para destacar elementos importantes ou criar banners chamativos.
              </p>
            </ModernCardContent>
          </ModernCard>
        </FadeIn>

        {/* Documentation Link */}
        <div className="text-center py-8">
          <ModernButton 
            variant="gradient" 
            size="lg"
            className="shadow-2xl"
          >
            <Palette className="mr-2 h-5 w-5" />
            Ver Documentação Completa
          </ModernButton>
        </div>
      </div>
    </PageTransition>
  );
}
