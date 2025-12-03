'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  FileText
} from 'lucide-react';
import { useEffect } from 'react';

const features = [
  {
    title: 'Dashboard Inteligente',
    description: 'Visualize suas finanças em tempo real com gráficos interativos e insights automáticos sobre seus gastos.',
    href: '/dashboard',
    icon: BarChart3,
    gradient: 'from-blue-500 to-cyan-500',
    iconBg: 'bg-gradient-to-br from-blue-100 to-cyan-100',
    iconColor: 'text-blue-600',
  },
  {
    title: 'Gestão de Transações',
    description: 'Registre e categorize todas suas receitas e despesas com facilidade. Controle total do seu dinheiro.',
    href: '/transactions',
    icon: CreditCard,
    gradient: 'from-green-500 to-emerald-500',
    iconBg: 'bg-gradient-to-br from-green-100 to-emerald-100',
    iconColor: 'text-green-600',
  },
  {
    title: 'Contas Bancárias',
    description: 'Gerencie múltiplas contas bancárias e cartões de crédito em um só lugar. Acompanhe saldos e limites.',
    href: '/bank-accounts',
    icon: Wallet,
    gradient: 'from-purple-500 to-pink-500',
    iconBg: 'bg-gradient-to-br from-purple-100 to-pink-100',
    iconColor: 'text-purple-600',
  },
  {
    title: 'Metas Financeiras',
    description: 'Defina objetivos e acompanhe seu progresso. Realize seus sonhos com planejamento inteligente.',
    href: '/financial-goals',
    icon: Target,
    gradient: 'from-orange-500 to-red-500',
    iconBg: 'bg-gradient-to-br from-orange-100 to-red-100',
    iconColor: 'text-orange-600',
  },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
        {/* Hero Section */}
        <section className="mb-20 animate-fade-in">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6 animate-bounce-slow">
                <Sparkles className="w-4 h-4" />
                Controle Financeiro Inteligente
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6 animate-slide-up">
                Finanças em Mãos
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-700 mb-4 animate-slide-up delay-100">
                Transforme sua relação com o dinheiro
              </p>
              
              <p className="text-lg text-gray-600 mb-10 animate-slide-up delay-200">
                Plataforma completa para gerenciar suas finanças pessoais com inteligência, 
                simplicidade e segurança. Tome decisões financeiras mais inteligentes.
              </p>

              {status === 'unauthenticated' ? (
                <div className="flex gap-4 justify-center md:justify-start animate-slide-up delay-300">
                  <Link href="/auth/signin">
                    <Button size="lg" className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                      <LogIn className="w-5 h-5" />
                      Fazer Login
                    </Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button size="lg" variant="outline" className="border-2 hover:bg-white/50 transition-all transform hover:scale-105">
                      Criar Conta Gratuita
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                    Ir para Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              )}
            </div>

            {/* Hero Image */}
            <div className="relative animate-slide-up delay-400">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-all duration-500">
                <img
                  src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=600&fit=crop&q=80"
                  alt="Gestão Financeira"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/50 to-transparent"></div>
              </div>
              
              {/* Floating Stats Cards */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Economia</p>
                    <p className="text-xl font-bold text-green-600">+32%</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-xl p-4 animate-float delay-500">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <PiggyBank className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Metas</p>
                    <p className="text-xl font-bold text-blue-600">8/10</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Funcionalidades Principais
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Tudo que você precisa para ter controle total das suas finanças
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link 
                  key={feature.href} 
                  href={status === 'authenticated' ? feature.href : '/auth/signin'}
                  className="group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <Card className="h-full hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-blue-200 transform hover:-translate-y-2 animate-fade-in-up bg-white/80 backdrop-blur-sm">
                    <CardHeader className="space-y-4">
                      <div className={`w-16 h-16 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                        <Icon className={`w-8 h-8 ${feature.iconColor}`} />
                      </div>
                      <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">
                        {feature.title}
                      </CardTitle>
                      <CardDescription className="text-base leading-relaxed">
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
        <section className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 md:p-12 mb-20 border border-gray-100">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Por que escolher Finanças em Mãos?
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                Uma plataforma completa e intuitiva que coloca você no controle total das suas finanças pessoais.
              </p>
              
              <div className="space-y-4">
                {[
                  { icon: CheckCircle2, text: 'Controle completo de receitas e despesas', color: 'text-blue-600' },
                  { icon: BarChart3, text: 'Análises detalhadas com gráficos interativos', color: 'text-purple-600' },
                  { icon: Target, text: 'Planejamento de metas e objetivos financeiros', color: 'text-green-600' },
                  { icon: Calendar, text: 'Previsões financeiras e orçamento mensal', color: 'text-orange-600' },
                  { icon: Shield, text: 'Segurança e privacidade dos seus dados', color: 'text-red-600' },
                  { icon: Zap, text: 'Interface moderna, rápida e intuitiva', color: 'text-cyan-600' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-4 group">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <p className="text-gray-700 text-lg pt-2">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <Card className="border-2 border-blue-100 hover:border-blue-300 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">Relatórios Completos</CardTitle>
                  </div>
                  <CardDescription className="text-base">
                    Gere relatórios detalhados de gastos por categoria, período e muito mais. Entenda para onde vai seu dinheiro.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 border-purple-100 hover:border-purple-300 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <TrendingDown className="w-5 h-5 text-purple-600" />
                    </div>
                    <CardTitle className="text-lg">Controle de Dívidas</CardTitle>
                  </div>
                  <CardDescription className="text-base">
                    Gerencie cartões de crédito, empréstimos e parcelas. Nunca mais perca o controle das suas dívidas.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-green-600" />
                    </div>
                    <CardTitle className="text-lg">Múltiplas Contas</CardTitle>
                  </div>
                  <CardDescription className="text-base">
                    Gerencie todas suas contas bancárias, carteiras digitais e investimentos em um único lugar.
                  </CardDescription>
                </CardHeader>
              </Card>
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
              <Link href="/auth/signup">
                <Button size="lg" variant="secondary" className="text-lg px-8 py-6 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
                  Criar Conta Gratuita
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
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
      `}</style>
    </div>
  );
}
