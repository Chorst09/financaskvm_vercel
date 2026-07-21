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
  ShieldCheck,
  ShieldAlert,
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
  Car,
  Lock,
  Key,
  Eye,
  Server,
  Fingerprint,
  RefreshCw,
  Clock,
  Network,
  Database,
  MonitorCheck
} from 'lucide-react';
import { useEffect, useState } from 'react';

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
    image: 'https://images.unsplash.com/photo-1556742212-5b321f3c261d?w=600&h=400&fit=crop&q=80',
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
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
        <section className="mb-20 animate-fade-in">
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
              
              <p className="text-xl md:text-2xl text-white mb-4 animate-slide-up delay-100">
                Transforme sua relação com o dinheiro
              </p>
              
              <p className="text-lg text-blue-100 mb-10 animate-slide-up delay-200">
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
                  <Link href="/auth/signup">
                    <Button size="lg" variant="outline" className="border-2 border-blue-400/50 text-blue-200 bg-blue-500/20 hover:bg-blue-500/30 hover:border-blue-300 backdrop-blur-sm transition-all transform hover:scale-105 w-full sm:w-auto">
                      Criar Conta Gratuita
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
              <div className="absolute -bottom-6 -left-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-4 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Economia</p>
                    <p className="text-xl font-bold text-green-400">+32%</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-6 -right-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-4 animate-float delay-500">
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
        </section>

        {/* Trial Offer Section */}
        <section className="mb-20">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Trial Card */}
            <div className="bg-gradient-to-br from-green-500 via-emerald-500 to-teal-600 rounded-3xl p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  <Zap className="w-4 h-4" />
                  Teste Gratuito
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Experimente por 7 Dias
                </h2>
                <p className="text-xl mb-6 opacity-95">
                  Teste todas as funcionalidades gratuitamente. 
                  Sem compromisso, sem cartão de crédito.
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Acesso Completo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Sem Compromisso</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Suporte Incluído</span>
                  </div>
                </div>
                <Link href="/auth/signup?trial=true">
                  <Button size="lg" variant="secondary" className="text-lg px-8 py-6 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
                    <Zap className="w-5 h-5 mr-2" />
                    Começar Teste Gratuito
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Premium Plans Card */}
            {plans.length > 0 && (
              <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-3xl p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                    <Star className="w-4 h-4" />
                    Planos Premium
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4">
                    Transforme suas Finanças
                  </h2>
                  <p className="text-xl mb-6 opacity-95">
                    Acesso completo a todas as funcionalidades premium. 
                    Comece a economizar e organize suas finanças de forma inteligente.
                  </p>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 mb-6">
                    <div className="text-sm opacity-75 mb-2">A partir de</div>
                    <div className="text-4xl font-bold mb-2">
                      R$ {Math.min(...plans.map(p => p.price)).toFixed(2).replace('.', ',')}
                    </div>
                    <div className="text-sm opacity-75 mb-4">
                      {plans.find(p => p.price === Math.min(...plans.map(pl => pl.price)))?.durationDays} dias de acesso
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-center items-center gap-2 text-sm">
                        <Shield className="w-4 h-4" />
                        <span>Pagamento 100% Seguro</span>
                      </div>
                      <div className="flex justify-center items-center gap-2 text-xs opacity-75">
                        <CreditCard className="w-3 h-3" />
                        <span>Processado pelo Mercado Pago</span>
                      </div>
                    </div>
                  </div>
                  <Link href="/plans">
                    <Button size="lg" variant="secondary" className="text-lg px-8 py-6 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all w-full">
                      <Crown className="w-5 h-5 mr-2" />
                      Ver Todos os Planos
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Funcionalidades Principais
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Tudo que você precisa para ter controle total das suas finanças
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link 
                  key={feature.href} 
                  href={status === 'authenticated' ? feature.href : '/auth/signin'}
                  className="group"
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
        </section>

        {/* Benefits Section with Images */}
        <section className="mb-20">
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white border-0 shadow-2xl transform hover:scale-105 transition-all overflow-hidden group">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop&q=80"
                  alt="Economize Mais"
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
        <section className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-8 md:p-12 mb-20 border border-white/20">
          <div className="grid md:grid-cols-2 gap-12">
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

        {/* Security Section - Cybersecurity */}
        <section className="mb-20">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 text-emerald-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <ShieldCheck className="w-4 h-4" />
              Proteção Cibernética Completa
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Segurança de Nível Empresarial
            </h2>
            <p className="text-lg text-blue-100 max-w-3xl mx-auto">
              Seus dados financeiros são protegidos pelas mais avançadas tecnologias de cibersegurança. 
              Infraestrutura segura, firewall robusto e proteção anti-DDoS para garantir a total integridade e disponibilidade da plataforma.
            </p>
          </div>

          {/* Main Security Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {/* Firewall */}
            <Card className="bg-white/5 backdrop-blur-md border border-emerald-500/30 hover:border-emerald-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-green-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20">
                  <ShieldAlert className="w-7 h-7 text-emerald-400" />
                </div>
                <CardTitle className="text-xl text-white">Firewall Avançado</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Sistema de firewall de próxima geração (NGFW) com inspeção profunda de pacotes, filtragem de tráfego e controle de acesso baseado em regras. Bloqueio automático de IPs maliciosos, port scanning e tentativas de intrusão. Monitoramento de todas as camadas da rede em tempo real.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-emerald-300">
                    <Check className="w-4 h-4" />
                    <span>Filtragem de tráfego bidirecional</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-emerald-300">
                    <Check className="w-4 h-4" />
                    <span>Bloqueio de IPs e portas maliciosas</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-emerald-300">
                    <Check className="w-4 h-4" />
                    <span>Prevenção contra intrusão (IPS)</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Anti-DDoS */}
            <Card className="bg-white/5 backdrop-blur-md border border-red-500/30 hover:border-red-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500/30 to-orange-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-red-500/20">
                  <ShieldCheck className="w-7 h-7 text-red-400" />
                </div>
                <CardTitle className="text-xl text-white">Proteção Anti-DDoS</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Mitigação avançada de ataques DDoS (Distributed Denial of Service) em todas as camadas (L3, L4 e L7). Absorção de picos de tráfego malicioso, proteção contra ataques volumétricos, protocolo e aplicação. Garantia de disponibilidade e performance da plataforma mesmo sob ataque.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-red-300">
                    <Check className="w-4 h-4" />
                    <span>Mitigação L3/L4/L7</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-red-300">
                    <Check className="w-4 h-4" />
                    <span>Scrubbing center global</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-red-300">
                    <Check className="w-4 h-4" />
                    <span>99.99% de uptime garantido</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Criptografia SSL/TLS */}
            <Card className="bg-white/5 backdrop-blur-md border border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/30 to-cyan-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/20">
                  <Lock className="w-7 h-7 text-blue-400" />
                </div>
                <CardTitle className="text-xl text-white">Criptografia SSL/TLS</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Todos os dados são transmitidos com criptografia TLS 1.3 de ponta a ponta, a mesma tecnologia utilizada por grandes instituições bancárias. Certificado SSL válido garante que nenhuma informação seja interceptada durante a transmissão entre seu dispositivo e nossos servidores.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-blue-300">
                    <Check className="w-4 h-4" />
                    <span>TLS 1.3 com criptografia AES-256</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-300">
                    <Check className="w-4 h-4" />
                    <span>Certificado SSL válido e renovado</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-300">
                    <Check className="w-4 h-4" />
                    <span>HSTS habilitado em todos os domínios</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Autenticação Segura */}
            <Card className="bg-white/5 backdrop-blur-md border border-purple-500/30 hover:border-purple-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/30 to-violet-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-purple-500/20">
                  <Fingerprint className="w-7 h-7 text-purple-400" />
                </div>
                <CardTitle className="text-xl text-white">Autenticação Segura</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Sistema robusto de autenticação com NextAuth.js, suporte a login social (Google OAuth), senhas hasheadas com bcrypt e proteção contra ataques de força bruta. Sessões segura com tokens JWT e invalidação automática de tokens expirados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-purple-300">
                    <Check className="w-4 h-4" />
                    <span>Hash de senhas com bcrypt</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-purple-300">
                    <Check className="w-4 h-4" />
                    <span>Tokens JWT com expiração</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-purple-300">
                    <Check className="w-4 h-4" />
                    <span>Proteção contra força bruta</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Monitoramento 24/7 */}
            <Card className="bg-white/5 backdrop-blur-md border border-amber-500/30 hover:border-amber-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/30 to-yellow-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/20">
                  <MonitorCheck className="w-7 h-7 text-amber-400" />
                </div>
                <CardTitle className="text-xl text-white">Monitoramento 24/7</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Infraestrutura monitorada continuamente com sistemas de detecção de intrusão (IDS/IPS), análise de logs em tempo real e alertas automáticos. Qualquer atividade suspeita é detectada e respondida instantaneamente, garantindo a segurança contínua de todos os dados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-amber-300">
                    <Check className="w-4 h-4" />
                    <span>Sistema de detecção de intrusão (IDS)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-amber-300">
                    <Check className="w-4 h-4" />
                    <span>Análise de logs em tempo real</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-amber-300">
                    <Check className="w-4 h-4" />
                    <span>Alertas automáticos de segurança</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Backup e Recuperação */}
            <Card className="bg-white/5 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-teal-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/20">
                  <RefreshCw className="w-7 h-7 text-cyan-400" />
                </div>
                <CardTitle className="text-xl text-white">Backup e Recuperação</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Sistema automático de backup com sincronização no Google Drive. Seus dados financeiros são salvos periodicamente em múltiplos locais geográficos, garantindo recuperação completa em caso de qualquer imprevisto. Backup criptografado e testado regularmente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-cyan-300">
                    <Check className="w-4 h-4" />
                    <span>Backup automático no Google Drive</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-cyan-300">
                    <Check className="w-4 h-4" />
                    <span>Criptografia em repouso (AES-256)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-cyan-300">
                    <Check className="w-4 h-4" />
                    <span>Recuperação granular de dados</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* LGPD */}
            <Card className="bg-white/5 backdrop-blur-md border border-pink-500/30 hover:border-pink-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-pink-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500/30 to-rose-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-pink-500/20">
                  <Eye className="w-7 h-7 text-pink-400" />
                </div>
                <CardTitle className="text-xl text-white">Conformidade LGPD</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Total conformidade com a Lei Geral de Proteção de Dados (LGPD). Seus dados pessoais e financeiros são tratados com o mais rigoroso cumprimento da legislação brasileira de proteção de dados. Coleta mínima de dados, consentimento explícito e direito de exclusão garantido.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-pink-300">
                    <Check className="w-4 h-4" />
                    <span>Coleta mínima de dados</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-pink-300">
                    <Check className="w-4 h-4" />
                    <span>Consentimento explícito do titular</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-pink-300">
                    <Check className="w-4 h-4" />
                    <span>Direito de exclusão e portabilidade</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Infraestrutura */}
            <Card className="bg-white/5 backdrop-blur-md border border-indigo-500/30 hover:border-indigo-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/20">
                  <Server className="w-7 h-7 text-indigo-400" />
                </div>
                <CardTitle className="text-xl text-white">Infraestrutura Segura</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Hospedado em infraestrutura cloud de alta segurança com certificações SOC 2 e ISO 27001. Data centers com acesso biométrico, redundância geográfica, proteção contra desastres naturais e conformidade com os mais altos padrões de segurança internacional.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-indigo-300">
                    <Check className="w-4 h-4" />
                    <span>Data centers certificados SOC 2</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-indigo-300">
                    <Check className="w-4 h-4" />
                    <span>Redundância geográfica ativa</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-indigo-300">
                    <Check className="w-4 h-4" />
                    <span>Acesso biométrico físico</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Segurança de Dados */}
            <Card className="bg-white/5 backdrop-blur-md border border-teal-500/30 hover:border-teal-400/60 transition-all duration-300 hover:shadow-2xl hover:shadow-teal-500/10 group">
              <CardHeader>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500/30 to-green-500/30 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-teal-500/20">
                  <Database className="w-7 h-7 text-teal-400" />
                </div>
                <CardTitle className="text-xl text-white">Segurança de Dados</CardTitle>
                <CardDescription className="text-blue-100 text-sm leading-relaxed">
                  Criptografia de dados em repouso com AES-256, isolamento de dados por usuário, acesso restrito baseado em funções (RBAC) e logs de auditoria completos de todas as operações. Dados financeiros nunca são compartilhados com terceiros.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-teal-300">
                    <Check className="w-4 h-4" />
                    <span>Isolamento de dados por tenant</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-teal-300">
                    <Check className="w-4 h-4" />
                    <span>Logs de auditoria completos</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-teal-300">
                    <Check className="w-4 h-4" />
                    <span>Zero compartilhamento com terceiros</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Security Stats Banner */}
          <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 backdrop-blur-md rounded-3xl border border-emerald-400/20 p-8 md:p-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center mb-3">
                  <ShieldCheck className="w-7 h-7 text-emerald-400" />
                </div>
                <p className="text-3xl font-bold text-white mb-1">99.99%</p>
                <p className="text-sm text-emerald-300">Uptime Garantido</p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/20 backdrop-blur-sm flex items-center justify-center mb-3">
                  <Lock className="w-7 h-7 text-blue-400" />
                </div>
                <p className="text-3xl font-bold text-white mb-1">AES-256</p>
                <p className="text-sm text-blue-300">Criptografia</p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/20 backdrop-blur-sm flex items-center justify-center mb-3">
                  <Clock className="w-7 h-7 text-purple-400" />
                </div>
                <p className="text-3xl font-bold text-white mb-1">24/7</p>
                <p className="text-sm text-purple-300">Monitoramento</p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 backdrop-blur-sm flex items-center justify-center mb-3">
                  <Key className="w-7 h-7 text-amber-400" />
                </div>
                <p className="text-3xl font-bold text-white mb-1">TLS 1.3</p>
                <p className="text-sm text-amber-300">Protocolo SSL</p>
              </div>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-white">Firewall NGFW</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span className="text-sm font-medium text-white">Anti-DDoS L3/L4/L7</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <Lock className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-white">Criptografia AES-256</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <Network className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium text-white">IPS/IDS</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <Eye className="w-4 h-4 text-pink-400" />
              <span className="text-sm font-medium text-white">LGPD</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <Server className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-medium text-white">SOC 2</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2.5">
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-white">Backup Automático</span>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="mb-20 relative">
          <div className="absolute inset-x-0 top-8 bottom-0 -z-10 rounded-[2rem] bg-gradient-to-br from-white/10 via-cyan-400/10 to-fuchsia-500/10 blur-2xl" />
          <div className="text-center mb-12">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 max-w-6xl mx-auto [perspective:1400px]">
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
                          <span className="text-4xl font-black text-white drop-shadow-lg">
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
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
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
          <section className="text-center bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-3xl p-12 md:p-16 shadow-2xl relative overflow-hidden">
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
                <Link href="/auth/signup">
                  <Button size="lg" className="text-lg px-8 py-6 bg-white/20 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white/30 hover:border-white/50 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
                    Criar Conta Gratuita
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
