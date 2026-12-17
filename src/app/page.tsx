'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogoDisplay } from '@/components/branding/logo-display';
import { 
  ArrowRight, 
  LogIn, 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  Target, 
  BarChart3, 
  PiggyBank, 
  Shield, 
  Zap, 
  CheckCircle2,
  Sparkles,
  TrendingDown,
  Calendar,
  FileText,
  Crown,
  Star,
  Check,
  Smartphone,
  Calculator,
  Settings,
  Plane,
  Car
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useScrollcraftEffects } from '@/components/landing/use-scrollcraft-effects';
import '@/components/landing/scrollcraft-effects.css';

const features = [
  {
    title: 'Dashboard Inteligente',
    description: 'Visualize suas finanças em tempo real com gráficos interativos e insights automáticos sobre seus gastos.',
    href: '/dashboard',
    icon: BarChart3,
    gradient: 'from-blue-500 to-cyan-500',
    iconBg: 'bg-gradient-to-br from-blue-100 to-cyan-100',
    iconColor: 'text-blue-600',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Gestão de Transações',
    description: 'Registre e categorize todas suas receitas e despesas com facilidade. Controle total do seu dinheiro.',
    href: '/transactions',
    icon: CreditCard,
    gradient: 'from-green-500 to-emerald-500',
    iconBg: 'bg-gradient-to-br from-green-100 to-emerald-100',
    iconColor: 'text-green-600',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Análise Mensal',
    description: 'Acompanhe seus gastos mensais com análises detalhadas e comparações entre períodos.',
    href: '/monthly-analysis',
    icon: BarChart3,
    gradient: 'from-orange-500 to-red-500',
    iconBg: 'bg-gradient-to-br from-orange-100 to-red-100',
    iconColor: 'text-orange-600',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Investimentos',
    description: 'Gerencie sua carteira de investimentos e acompanhe a rentabilidade dos seus ativos.',
    href: '/investments',
    icon: TrendingUp,
    gradient: 'from-teal-500 to-cyan-500',
    iconBg: 'bg-gradient-to-br from-teal-100 to-cyan-100',
    iconColor: 'text-teal-600',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Metas Financeiras',
    description: 'Defina objetivos e acompanhe seu progresso. Realize seus sonhos com planejamento inteligente.',
    href: '/financial-goals',
    icon: Target,
    gradient: 'from-pink-500 to-rose-500',
    iconBg: 'bg-gradient-to-br from-pink-100 to-rose-100',
    iconColor: 'text-pink-600',
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Reformas',
    description: 'Planeje e acompanhe os custos de reformas e melhorias na sua casa ou imóvel.',
    href: '/renovations',
    icon: Settings,
    gradient: 'from-amber-500 to-orange-500',
    iconBg: 'bg-gradient-to-br from-amber-100 to-orange-100',
    iconColor: 'text-amber-600',
    image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Viagens e Lazer',
    description: 'Organize e controle os gastos com viagens, passeios e atividades de lazer.',
    href: '/travel',
    icon: Plane,
    gradient: 'from-sky-500 to-blue-500',
    iconBg: 'bg-gradient-to-br from-sky-100 to-blue-100',
    iconColor: 'text-sky-600',
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Cartões de Crédito',
    description: 'Gerencie seus cartões de crédito, acompanhe faturas e controle limites disponíveis.',
    href: '/credit-cards',
    icon: CreditCard,
    gradient: 'from-violet-500 to-purple-500',
    iconBg: 'bg-gradient-to-br from-violet-100 to-purple-100',
    iconColor: 'text-violet-600',
    image: 'https://images.unsplash.com/photo-1613243555988-441166d4d6fd?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Contas Bancárias',
    description: 'Gerencie múltiplas contas bancárias em um só lugar. Acompanhe saldos e limites.',
    href: '/bank-accounts',
    icon: Wallet,
    gradient: 'from-emerald-500 to-green-500',
    iconBg: 'bg-gradient-to-br from-emerald-100 to-green-100',
    iconColor: 'text-emerald-600',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Cálculos de Juros',
    description: 'Descubra a taxa de juros real em parcelamentos. Calcule quanto você realmente paga de juros.',
    href: '/interest-calculator',
    icon: Calculator,
    gradient: 'from-cyan-500 to-blue-500',
    iconBg: 'bg-gradient-to-br from-cyan-100 to-blue-100',
    iconColor: 'text-cyan-600',
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop&q=80',
  },
  {
    title: 'Veículos',
    description: 'Controle todos os gastos com seus veículos: combustível, manutenção, seguro e mais.',
    href: '/vehicles',
    icon: Car,
    gradient: 'from-slate-500 to-gray-500',
    iconBg: 'bg-gradient-to-br from-slate-100 to-gray-100',
    iconColor: 'text-slate-600',
    image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=600&h=400&fit=crop&q=80',
  },
];

interface LicensePlan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

const pricingCardThemes = [
  {
    shell: 'from-sky-500 via-blue-600 to-indigo-700 border-sky-300/60 shadow-sky-950/40',
    accent: 'from-cyan-300 to-blue-500',
    icon: 'from-cyan-300 via-sky-400 to-blue-600 shadow-cyan-500/30',
    button: 'from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:via-blue-500 hover:to-indigo-500 shadow-blue-950/30',
    check: 'bg-cyan-300/20 text-cyan-100 ring-cyan-200/40',
    glow: 'bg-cyan-300/25',
  },
  {
    shell: 'from-violet-500 via-fuchsia-600 to-rose-600 border-fuchsia-300/60 shadow-fuchsia-950/40',
    accent: 'from-fuchsia-300 to-rose-400',
    icon: 'from-violet-300 via-fuchsia-400 to-rose-500 shadow-fuchsia-500/30',
    button: 'from-violet-500 via-fuchsia-500 to-rose-500 hover:from-violet-400 hover:via-fuchsia-400 hover:to-rose-400 shadow-fuchsia-950/30',
    check: 'bg-fuchsia-300/20 text-fuchsia-100 ring-fuchsia-200/40',
    glow: 'bg-fuchsia-300/25',
  },
  {
    shell: 'from-amber-300 via-orange-500 to-pink-600 border-amber-200/70 shadow-orange-950/40',
    accent: 'from-yellow-200 to-pink-300',
    icon: 'from-yellow-200 via-orange-400 to-pink-500 shadow-orange-500/30',
    button: 'from-yellow-400 via-orange-500 to-pink-600 hover:from-yellow-300 hover:via-orange-400 hover:to-pink-500 shadow-orange-950/30',
    check: 'bg-yellow-200/25 text-yellow-50 ring-yellow-100/50',
    glow: 'bg-yellow-200/25',
  },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [plans, setPlans] = useState<LicensePlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const fxRef = useRef<HTMLDivElement>(null);
  // Efeitos de rolagem do Scrollcraft; remonta quando a página e os planos aparecem
  useScrollcraftEffects(fxRef, [status, loadingPlans]);

  // Array de imagens financeiras para transição
  const financialImages = [
    {
      src: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=600&fit=crop&q=80",
      alt: "Gestão Financeira - Dashboard"
    },
    {
      src: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=600&fit=crop&q=80",
      alt: "Planejamento Financeiro"
    },
    {
      src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
      alt: "Análise de Investimentos"
    },
    {
      src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80",
      alt: "Controle de Gastos"
    },
    {
      src: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop&q=80",
      alt: "Economia e Poupança"
    }
  ];

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  // Transição automática de imagens
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        (prevIndex + 1) % financialImages.length
      );
    }, 4000); // Troca a cada 4 segundos

    return () => clearInterval(interval);
  }, [financialImages.length]);

  // Carregar planos disponíveis
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        console.log('🔍 Home: Carregando planos...');
        const response = await fetch('/api/public/plans', {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (response.ok) {
          const plansData = await response.json();
          console.log('📋 Home: Planos recebidos:', plansData);
          setPlans(plansData);
        } else {
          // Fallback com valores corretos se a API falhar
          console.log('⚠️ API falhou, usando valores hardcoded corretos');
          setPlans([
            {
              id: '1',
              name: '30_days',
              displayName: '30 Dias',
              durationDays: 30,
              price: 29.90,
              features: [
                'Acesso completo por 30 dias',
                'Backup automático no Google Drive',
                'Suporte por email',
                'Todas as funcionalidades'
              ],
              isActive: true
            },
            {
              id: '2',
              name: '90_days',
              displayName: '90 Dias',
              durationDays: 90,
              price: 82.50,
              features: [
                'Acesso completo por 90 dias',
                'Backup automático no Google Drive',
                'Suporte prioritário',
                'Todas as funcionalidades',
                'Economia: R$ 2,40/mês'
              ],
              isActive: true
            },
            {
              id: '3',
              name: '180_days',
              displayName: '180 Dias',
              durationDays: 180,
              price: 152.40,
              features: [
                'Acesso completo por 180 dias',
                'Backup automático no Google Drive',
                'Suporte prioritário',
                'Todas as funcionalidades',
                'Economia: R$ 4,50/mês'
              ],
              isActive: true
            },
            {
              id: '4',
              name: '365_days',
              displayName: '365 Dias',
              durationDays: 365,
              price: 286.80,
              features: [
                'Acesso completo por 365 dias',
                'Backup automático no Google Drive',
                'Suporte VIP',
                'Todas as funcionalidades',
                'Economia: R$ 6,00/mês',
                '🏆 Melhor Preço'
              ],
              isActive: true
            }
          ]);
        }
      } catch (error) {
        console.error('❌ Erro ao carregar planos:', error);
        // Fallback com valores corretos em caso de erro
        setPlans([
          {
            id: '1',
            name: '30_days',
            displayName: '30 Dias',
            durationDays: 30,
            price: 29.90,
            features: [
              'Acesso completo por 30 dias',
              'Backup automático no Google Drive',
              'Suporte por email',
              'Todas as funcionalidades'
            ],
            isActive: true
          },
          {
            id: '2',
            name: '90_days',
            displayName: '90 Dias',
            durationDays: 90,
            price: 82.50,
            features: [
              'Acesso completo por 90 dias',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              'Economia: R$ 2,40/mês'
            ],
            isActive: true
          },
          {
            id: '3',
            name: '180_days',
            displayName: '180 Dias',
            durationDays: 180,
            price: 152.40,
            features: [
              'Acesso completo por 180 dias',
              'Backup automático no Google Drive',
              'Suporte prioritário',
              'Todas as funcionalidades',
              'Economia: R$ 4,50/mês'
            ],
            isActive: true
          },
          {
            id: '4',
            name: '365_days',
            displayName: '365 Dias',
            durationDays: 365,
            price: 286.80,
            features: [
              'Acesso completo por 365 dias',
              'Backup automático no Google Drive',
              'Suporte VIP',
              'Todas as funcionalidades',
              'Economia: R$ 6,00/mês',
              '🏆 Melhor Preço'
            ],
            isActive: true
          }
        ]);
      } finally {
        setLoadingPlans(false);
      }
    };

    fetchPlans();
  }, []);

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={fxRef} className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      <span data-sc-progress aria-hidden="true" className="sc-fx-progress" />
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        
        {/* Estrelas animadas */}
        <div className="absolute top-10 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-twinkle"></div>
        <div className="absolute top-32 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-twinkle delay-1000"></div>
        <div className="absolute bottom-32 left-1/3 w-1.5 h-1.5 bg-white/35 rounded-full animate-twinkle delay-500"></div>
        <div className="absolute top-1/2 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-twinkle delay-2000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
        {/* Hero Section */}
        <section data-sc-act="flow" className="mb-20 animate-fade-in">
          <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-center">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 backdrop-blur-sm border border-blue-400/30 text-blue-200 px-4 py-2 rounded-full text-sm font-semibold mb-6 animate-bounce-slow">
                <Sparkles className="w-4 h-4" />
                Controle Financeiro Inteligente
              </div>
              
              <div className="flex justify-center md:justify-start mb-6 animate-slide-up">
                <LogoDisplay 
                  className="h-24 md:h-30 w-auto flex-shrink-0"
                  showText={false}
                />
              </div>
              
              <p className="text-xl md:text-2xl font-semibold text-white mb-4 animate-slide-up delay-100">
                Transforme sua relação com o dinheiro
              </p>
              
              <p className="text-lg text-blue-50 mb-10 animate-slide-up delay-200">
                Plataforma completa para gerenciar suas finanças pessoais com inteligência, 
                simplicidade e segurança. Tome decisões financeiras mais inteligentes.
              </p>

              {status === 'unauthenticated' ? (
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start animate-slide-up delay-300">
                  <Link href="/auth/signin">
                    <Button size="lg" className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 w-full sm:w-auto">
                      <LogIn className="w-5 h-5" />
                      Fazer Login
                    </Button>
                  </Link>
                  <Link href="/plans">
                    <Button size="lg" variant="outline" className="border-2 border-blue-400/50 text-blue-200 bg-blue-500/20 hover:bg-blue-500/30 hover:border-blue-300 backdrop-blur-sm transition-all transform hover:scale-105 w-full sm:w-auto">
                      Escolha um Plano
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start animate-slide-up delay-300">
                  <Link href="/dashboard">
                    <Button size="lg" className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 w-full sm:w-auto">
                      Ir para Dashboard
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link href="/plans">
                    <Button size="lg" variant="outline" className="gap-2 border-2 border-purple-400/50 text-purple-200 bg-purple-500/20 hover:bg-purple-500/30 hover:border-purple-300 backdrop-blur-sm transition-all transform hover:scale-105 w-full sm:w-auto">
                      <Crown className="w-5 h-5" />
                      Comprar
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Hero Image com Transição */}
            <div data-sc-parallax="-0.08">
            <div className="relative animate-slide-up delay-400">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-all duration-500 bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm border border-white/10">
                {/* Container de imagens com transição */}
                <div className="relative w-full h-96 md:h-[500px] overflow-hidden">
                  {financialImages.map((image, index) => (
                    <div
                      key={index}
                      className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <img
                        src={image.src}
                        alt={image.alt}
                        data-fx-zoom
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-blue-900/70 via-blue-900/30 to-transparent"></div>
                    </div>
                  ))}
                  
                  {/* Overlay com informações */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                  
                  {/* Indicadores de imagem */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                    {financialImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          index === currentImageIndex 
                            ? 'bg-white w-8' 
                            : 'bg-white/50 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Floating Stats Cards */}
              <div data-fx-depth="near" className="absolute -bottom-6 -left-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-4 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Economia</p>
                    <p data-fx-count className="text-xl font-bold text-green-400">+32%</p>
                  </div>
                </div>
              </div>
              
              <div data-fx-depth="far" className="absolute -top-6 -right-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-4 animate-float delay-500">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <PiggyBank className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Metas</p>
                    <p className="text-xl font-bold text-blue-400">8/10</p>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </section>

        {/* Features Section: trilho horizontal guiado pela rolagem (Scrollcraft "pan").
            Sem o motor ou com movimento reduzido, continua sendo a grade de sempre. */}
        <section data-sc-act="pan" data-sc-span="3.2" className="fx-pan mb-20">
          <div data-sc-stage className="fx-pan__stage">
          <div className="fx-pan__head text-center mb-12" data-sc-in>
            <h2 className="text-4xl font-bold text-white mb-4">
              Funcionalidades Principais
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Tudo que você precisa para ter controle total das suas finanças
            </p>
          </div>
          
          <div className="fx-pan__rail grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6" data-sc-pan data-sc-in data-sc-stagger="70">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link 
                  key={feature.href} 
                  href={status === 'authenticated' ? feature.href : '/auth/signin'}
                  className="group fx-pan__item"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Card className="h-full hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-white/10 hover:border-blue-400/50 transform hover:-translate-y-2 animate-fade-in-up bg-white/10 backdrop-blur-md overflow-hidden">
                    {/* Image Background */}
                    <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${feature.gradient}`}>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.42),transparent_30%),linear-gradient(135deg,rgba(15,23,42,0.08),rgba(15,23,42,0.6))]" />
                      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-2xl bg-white/20 blur-xl" />
                      <div className="absolute left-6 top-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 shadow-2xl backdrop-blur-sm">
                        <Icon className="h-8 w-8 text-white drop-shadow" />
                      </div>
                      <img
                        src={feature.image}
                        alt={feature.title}
                        data-fx-drift
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80"
                        onError={(event) => {
                          event.currentTarget.style.opacity = '0';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/45 to-transparent"></div>
                    </div>
                    
                    <CardHeader className="space-y-3 relative z-10">
                      <div className={`w-12 h-12 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                        <Icon className={`w-6 h-6 ${feature.iconColor}`} />
                      </div>
                      <CardTitle className="text-base text-white group-hover:text-blue-400 transition-colors">
                        {feature.title}
                      </CardTitle>
                      <CardDescription className="text-xs leading-relaxed text-blue-100">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
          </div>
        </section>

        {/* Benefits Section with Images */}
        <section data-sc-act="flow" className="mb-20">
          <div className="grid md:grid-cols-2 gap-8" data-sc-in data-sc-stagger="70">
            <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white border-0 shadow-2xl transform hover:scale-105 transition-all overflow-hidden group">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop&q=80"
                  alt="Economize Mais"
                  data-fx-reveal
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-600 to-transparent"></div>
              </div>
              <CardHeader>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <PiggyBank className="w-7 h-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Economize Mais</CardTitle>
                <CardDescription className="text-white/90 text-base">
                  Identifique gastos desnecessários e oportunidades de economia com análises inteligentes e relatórios detalhados.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-green-600 to-emerald-600 text-white border-0 shadow-2xl transform hover:scale-105 transition-all overflow-hidden group">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop&q=80"
                  alt="Cresça Financeiramente"
                  data-fx-reveal
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-600 to-transparent"></div>
              </div>
              <CardHeader>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <TrendingUp className="w-7 h-7" />
                </div>
                <CardTitle className="text-2xl mb-2">Cresça Financeiramente</CardTitle>
                <CardDescription className="text-white/90 text-base">
                  Acompanhe seu patrimônio, defina metas e alcance seus objetivos financeiros com planejamento estratégico.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* Why Choose Section */}
        <section data-sc-act="flow" className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-8 md:p-12 mb-20 border border-white/20">
          <div className="grid md:grid-cols-2 gap-12" data-sc-in data-sc-stagger="70">
            <div>
              <h2 className="text-3xl font-bold text-white mb-6">
                Por que escolher Finanças Zen?
              </h2>
              <p className="text-blue-100 text-lg mb-8">
                Uma plataforma completa e intuitiva que coloca você no controle total das suas finanças pessoais.
              </p>
              
              <div className="space-y-4">
                {[
                  { icon: CheckCircle2, text: 'Controle completo de receitas e despesas', color: 'text-blue-600' },
                  { icon: BarChart3, text: 'Análises detalhadas com gráficos interativos', color: 'text-purple-600' },
                  { icon: Target, text: 'Planejamento de metas e objetivos financeiros', color: 'text-green-600' },
                  { icon: Calendar, text: 'Planejamento financeiro e orçamento mensal', color: 'text-orange-600' },
                  { icon: Shield, text: 'Segurança e privacidade dos seus dados', color: 'text-red-600' },
                  { icon: Zap, text: 'Interface moderna, rápida e intuitiva', color: 'text-cyan-600' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-4 group">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <p className="text-white text-lg pt-2">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <Card className="border-2 border-blue-500/30 hover:border-blue-400/50 transition-colors bg-white/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 backdrop-blur-sm flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <CardTitle className="text-lg text-white">Relatórios Completos</CardTitle>
                  </div>
                  <CardDescription className="text-base text-blue-100">
                    Gere relatórios detalhados de gastos por categoria, período e muito mais. Entenda para onde vai seu dinheiro.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 border-purple-500/30 hover:border-purple-400/50 transition-colors bg-white/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 backdrop-blur-sm flex items-center justify-center">
                      <TrendingDown className="w-5 h-5 text-purple-400" />
                    </div>
                    <CardTitle className="text-lg text-white">Controle de Dívidas</CardTitle>
                  </div>
                  <CardDescription className="text-base text-blue-100">
                    Gerencie cartões de crédito, empréstimos e parcelas. Nunca mais perca o controle das suas dívidas.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 border-green-500/30 hover:border-green-400/50 transition-colors bg-white/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 backdrop-blur-sm flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-green-400" />
                    </div>
                    <CardTitle className="text-lg text-white">Múltiplas Contas</CardTitle>
                  </div>
                  <CardDescription className="text-base text-blue-100">
                    Gerencie todas suas contas bancárias, carteiras digitais e investimentos em um único lugar.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section data-sc-act="flow" className="mb-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-blue-950/80 to-purple-950/80 rounded-3xl"></div>
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.15),transparent_50%)]"></div>
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_50%,rgba(147,51,234,0.15),transparent_50%)]"></div>
          </div>
          
          <div className="relative z-10 p-8 md:p-12 border border-white/10 rounded-3xl backdrop-blur-sm">
            <div className="text-center mb-12" data-sc-in>
              <div className="inline-flex items-center gap-2 bg-blue-500/20 backdrop-blur-sm border border-blue-400/30 text-blue-200 px-4 py-2 rounded-full text-sm font-semibold mb-6 shadow-lg">
                <Shield className="w-4 h-4" />
                Segurança de Nível Empresarial
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">
                Seus Dados Protegidos com Cybersegurança Avançada
              </h2>
              <p className="text-lg text-blue-100 max-w-3xl mx-auto">
                Investimos em infraestrutura de segurança robusta para garantir que suas informações financeiras 
                estejam sempre protegidas contra ameaças digitais
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" data-sc-in data-sc-stagger="70">
              {/* Firewall Protection */}
              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
                <Card className="relative bg-white/5 backdrop-blur-md border-2 border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 overflow-hidden group-hover:transform group-hover:scale-105">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
                  <CardHeader className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4 shadow-xl group-hover:shadow-blue-500/50 transition-shadow">
                      <Shield className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl text-white mb-3">
                      Firewall Avançado
                    </CardTitle>
                    <CardDescription className="text-blue-100 text-base leading-relaxed">
                      Proteção em múltiplas camadas com firewall de última geração que monitora 
                      e bloqueia ameaças em tempo real, garantindo acesso seguro aos seus dados.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Bloqueio automático de ameaças</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Monitoramento 24/7</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Filtros de segurança avançados</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Anti-DDoS Protection */}
              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
                <Card className="relative bg-white/5 backdrop-blur-md border-2 border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 overflow-hidden group-hover:transform group-hover:scale-105">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>
                  <CardHeader className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4 shadow-xl group-hover:shadow-purple-500/50 transition-shadow">
                      <Zap className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl text-white mb-3">
                      Proteção Anti-DDoS
                    </CardTitle>
                    <CardDescription className="text-blue-100 text-base leading-relaxed">
                      Sistema robusto de proteção contra ataques de negação de serviço (DDoS), 
                      garantindo disponibilidade e estabilidade 24 horas por dia.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Detecção inteligente de ataques</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Mitigação automática</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Uptime garantido 99.9%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Backup System */}
              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
                <Card className="relative bg-white/5 backdrop-blur-md border-2 border-green-500/30 hover:border-green-400/50 transition-all duration-300 overflow-hidden group-hover:transform group-hover:scale-105">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl"></div>
                  <CardHeader className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-4 shadow-xl group-hover:shadow-green-500/50 transition-shadow">
                      <CheckCircle2 className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl text-white mb-3">
                      Backup Automático
                    </CardTitle>
                    <CardDescription className="text-blue-100 text-base leading-relaxed">
                      Seus dados são automaticamente copiados e armazenados em múltiplos locais seguros. 
                      Recuperação rápida em caso de qualquer imprevisto.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Backup diário automático</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Armazenamento redundante</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span>Recuperação instantânea</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Security Stats */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6" data-sc-in data-sc-stagger="70">
                <div className="text-center">
                  <div data-fx-count className="text-3xl md:text-4xl font-bold text-blue-400 mb-2">99.9%</div>
                  <div className="text-sm text-blue-100">Disponibilidade</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-green-400 mb-2">24/7</div>
                  <div className="text-sm text-blue-100">Monitoramento</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-purple-400 mb-2">256-bit</div>
                  <div className="text-sm text-blue-100">Criptografia SSL</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-orange-400 mb-2">Diário</div>
                  <div className="text-sm text-blue-100">Backup Automático</div>
                </div>
              </div>
            </div>

            {/* Additional Security Info */}
            <div className="mt-8 text-center">
              <p className="text-blue-100 text-sm md:text-base max-w-3xl mx-auto">
                <strong className="text-white">Segurança é nossa prioridade.</strong> Utilizamos as melhores práticas 
                de cybersegurança da indústria para proteger suas informações financeiras. Toda comunicação é 
                criptografada, e seus dados são armazenados em servidores seguros com certificação de segurança.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section data-sc-act="flow" className="mb-20 relative">
          <div className="absolute inset-x-0 top-8 bottom-0 -z-10 rounded-[2rem] bg-gradient-to-br from-white/10 via-cyan-400/10 to-fuchsia-500/10 blur-2xl" />
          <div className="text-center mb-12" data-sc-in>
            <div className="inline-flex items-center gap-2 bg-white/15 text-cyan-50 px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-white/25 shadow-lg shadow-blue-950/20 backdrop-blur-md">
              <Crown className="w-4 h-4" />
              Planos Premium
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">
              Escolha o Plano Ideal
            </h2>
            <p className="text-lg text-blue-50/90 max-w-2xl mx-auto">
              Desbloqueie todo o potencial da plataforma com recursos avançados e suporte prioritário
            </p>
          </div>

          {loadingPlans ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          ) : plans.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 max-w-6xl mx-auto [perspective:1400px]" data-sc-in data-sc-stagger="70">
              {plans.map((plan, index) => {
                const isPopular = plan.durationDays === 365; // Plano anual como popular
                const monthlyPrice = plan.price / (plan.durationDays / 30);
                const theme = pricingCardThemes[index % pricingCardThemes.length];
                
                return (
                  <Card 
                    key={plan.id} 
                    className={`group relative overflow-hidden border bg-gradient-to-br ${theme.shell} text-white shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:[transform:perspective(1200px)_rotateX(4deg)_rotateY(-5deg)_translateY(-12px)] hover:shadow-[0_32px_80px_rgba(2,6,23,0.45)] ${isPopular ? 'scale-[1.02] ring-2 ring-white/45' : 'ring-1 ring-white/15'}`}
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_12%,rgba(255,255,255,0.42),transparent_32%),linear-gradient(145deg,rgba(255,255,255,0.22),transparent_42%,rgba(15,23,42,0.28))]" />
                    <div className={`absolute -right-10 -top-8 h-32 w-64 rotate-12 rounded-3xl ${theme.glow} blur-3xl transition-transform duration-500 group-hover:scale-110`} />
                    <div className="absolute inset-x-6 bottom-0 h-20 rounded-t-full bg-black/20 blur-2xl" />
                    {isPopular && (
                      <div className={`absolute top-0 left-0 right-0 z-10 bg-gradient-to-r ${theme.accent} text-slate-950 text-center py-2 text-sm font-bold shadow-lg`}>
                        <Star className="w-4 h-4 inline mr-1" />
                        Mais Popular
                      </div>
                    )}
                    
                    <CardHeader className={`relative z-10 text-center ${isPopular ? 'pt-14' : 'pt-8'}`}>
                      <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${theme.icon} flex items-center justify-center mb-5 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-3`}>
                        <Crown className="w-8 h-8 text-white" />
                      </div>
                      
                      <CardTitle className="text-2xl font-bold text-white drop-shadow">
                        {plan.displayName}
                      </CardTitle>
                      
                      <div className="mt-4">
                        <div className="flex items-baseline justify-center gap-1">
                          <span data-fx-count className="text-4xl font-black text-white drop-shadow-lg">
                            R$ {plan.price.toFixed(2).replace('.', ',')}
                          </span>
                          <span className="text-white/75">
                            /{plan.durationDays} dias
                          </span>
                        </div>
                        <div className="text-sm text-white/80 mt-1">
                          R$ {monthlyPrice.toFixed(0)}/mês
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="relative z-10 space-y-4">
                      {/* Features */}
                      <div className="space-y-3">
                        {plan.features.map((feature, featureIndex) => (
                          <div key={featureIndex} className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ring-1 ${theme.check} shadow-sm backdrop-blur-sm`}>
                              <Check className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-white/90 text-sm font-medium">{feature}</span>
                          </div>
                        ))}
                      </div>

                      {/* CTA Button */}
                      <div className="pt-4">
                        <Link href="/plans" className="block">
                        <Button 
                          className={`w-full bg-gradient-to-r ${theme.button} text-white shadow-xl transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl border border-white/20`}
                          size="lg"
                        >
                          <Crown className="w-4 h-4 mr-2" />
                          Comprar
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Crown className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600">Nenhum plano disponível no momento</p>
            </div>
          )}

          {/* Benefits Section */}
          <div className="mt-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 md:p-12">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                Por que escolher um plano premium?
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8" data-sc-in data-sc-stagger="70">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-blue-500/20 backdrop-blur-sm flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-blue-400" />
                </div>
                <h4 className="font-semibold text-white mb-2">Recursos Avançados</h4>
                <p className="text-blue-100 text-sm">
                  Acesso completo a todas as funcionalidades premium da plataforma
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-purple-500/20 backdrop-blur-sm flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="font-semibold text-white mb-2">Suporte Prioritário</h4>
                <p className="text-blue-100 text-sm">
                  Atendimento especializado e suporte técnico prioritário
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-green-500/20 backdrop-blur-sm flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-green-400" />
                </div>
                <h4 className="font-semibold text-white mb-2">Relatórios Avançados</h4>
                <p className="text-blue-100 text-sm">
                  Análises detalhadas e insights personalizados para suas finanças
                </p>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="border-t border-white/20 pt-8">
              <div className="text-center mb-6">
                <h4 className="text-lg font-semibold text-white mb-2">
                  Formas de Pagamento Aceitas
                </h4>
                <p className="text-blue-100 text-sm">
                  Processamento seguro via Mercado Pago
                </p>
              </div>
              
              <div className="flex justify-center items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 shadow-sm">
                  <CreditCard className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-medium text-white">Cartão de Crédito</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 shadow-sm">
                  <Smartphone className="w-5 h-5 text-green-400" />
                  <span className="text-sm font-medium text-white">PIX</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 shadow-sm">
                  <FileText className="w-5 h-5 text-orange-400" />
                  <span className="text-sm font-medium text-white">Boleto</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 shadow-sm">
                  <Wallet className="w-5 h-5 text-purple-400" />
                  <span className="text-sm font-medium text-white">Saldo MP</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {status === 'unauthenticated' && (
          <section data-sc-act="flow" data-sc-in className="text-center bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-3xl p-12 md:p-16 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10">
              <Sparkles className="w-12 h-12 mx-auto mb-6 animate-pulse" />
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Comece Agora Gratuitamente
              </h2>
              <p className="text-xl mb-8 opacity-95 max-w-2xl mx-auto">
                Junte-se a milhares de pessoas que já transformaram suas finanças. 
                Crie sua conta em menos de 1 minuto!
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/plans">
                  <Button size="lg" className="text-lg px-8 py-6 bg-white/20 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white/30 hover:border-white/50 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
                    Escolha um Plano
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                {plans.length > 0 && (
                  <Link href="/plans">
                    <Button size="lg" className="text-lg px-8 py-6 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 backdrop-blur-sm border-2 border-yellow-400/50 text-yellow-100 hover:from-yellow-400/30 hover:to-orange-400/30 hover:border-yellow-300/70 hover:text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
                      <Crown className="w-5 h-5 mr-2" />
                      Comprar
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        
        .animate-twinkle {
          animation: twinkle 2s ease-in-out infinite;
        }
        
        .delay-100 {
          animation-delay: 100ms;
        }
        
        .delay-200 {
          animation-delay: 200ms;
        }
        
        .delay-300 {
          animation-delay: 300ms;
        }
        
        .delay-400 {
          animation-delay: 400ms;
        }
        
        .delay-500 {
          animation-delay: 500ms;
        }
        
        .delay-1000 {
          animation-delay: 1000ms;
        }
        
        .delay-2000 {
          animation-delay: 2000ms;
        }
      `}</style>
    </div>
  );
}
