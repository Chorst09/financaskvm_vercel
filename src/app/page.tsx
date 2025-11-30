'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, LogIn, LogOut, CreditCard, Wallet, TrendingUp, Target } from 'lucide-react';
import { useEffect } from 'react';

const features = [
  {
    title: 'Dashboard',
    description: 'Visão geral com gráficos e transações recentes.',
    href: '/dashboard',
    icon: TrendingUp,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    title: 'Transações',
    description: 'Gerencie todas as suas receitas e despesas.',
    href: '/transactions',
    icon: CreditCard,
    color: 'bg-green-100 text-green-600',
  },
  {
    title: 'Contas Bancárias',
    description: 'Controle suas contas.',
    href: '/bank-accounts',
    icon: Wallet,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    title: 'Metas',
    description: 'Defina e acompanhe suas metas.',
    href: '/goals',
    icon: Target,
    color: 'bg-orange-100 text-orange-600',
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Bem-vindo ao Finanças em Mãos
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Sua plataforma completa para controle financeiro pessoal
          </p>

          {status === 'unauthenticated' ? (
            <div className="flex gap-4 justify-center">
              <Link href="/auth/signin">
                <Button size="lg" className="gap-2">
                  <LogIn className="w-5 h-5" />
                  Fazer Login
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="lg" variant="outline">
                  Criar Conta
                </Button>
              </Link>
            </div>
          ) : (
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Ir para Dashboard
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          )}
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Funcionalidades Principais
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={status === 'authenticated' ? feature.href : '/auth/signin'}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-2`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Info Section */}
        <section className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Por que escolher Finanças em Mãos?
          </h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-center gap-3">
              <span className="text-blue-600 font-bold">✓</span>
              Controle completo de suas finanças
            </li>
            <li className="flex items-center gap-3">
              <span className="text-blue-600 font-bold">✓</span>
              Análise detalhada de gastos e receitas
            </li>
            <li className="flex items-center gap-3">
              <span className="text-blue-600 font-bold">✓</span>
              Planejamento de metas financeiras
            </li>
            <li className="flex items-center gap-3">
              <span className="text-blue-600 font-bold">✓</span>
              Interface moderna e intuitiva
            </li>
            <li className="flex items-center gap-3">
              <span className="text-blue-600 font-bold">✓</span>
              Segurança de dados garantida
            </li>
          </ul>
        </section>

        {/* CTA Section */}
        {status === 'unauthenticated' && (
          <section className="text-center bg-blue-600 text-white rounded-lg p-12">
            <h2 className="text-3xl font-bold mb-4">
              Comece agora mesmo
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Crie sua conta e comece a controlar suas finanças
            </p>
            <Link href="/auth/signup">
              <Button size="lg" variant="secondary">
                Criar Conta Gratuita
              </Button>
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
