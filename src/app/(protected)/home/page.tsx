"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { AnalyticsSummary } from '@/components/analytics/analytics-summary';

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const slides = [
    {
      title: 'Bem-vindo ao Finanças Zen',
      subtitle: 'Sua plataforma completa para controle financeiro pessoal.',
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=400&fit=crop'
    },
    {
      title: 'Controle Total das Finanças',
      subtitle: 'Gerencie receitas, despesas e investimentos em um só lugar.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=400&fit=crop'
    },
    {
      title: 'Analytics Avançado',
      subtitle: 'Visualize tendências e tome decisões inteligentes.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=400&fit=crop'
    }
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="w-full p-8 space-y-8">
      {/* Hero Carousel */}
      <div className="relative h-[400px] rounded-xl overflow-hidden shadow-2xl">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${slide.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="flex flex-col items-center justify-center h-full text-white text-center px-4">
              <h1 className="text-5xl md:text-6xl font-bold mb-4">{slide.title}</h1>
              <p className="text-xl md:text-2xl max-w-2xl">{slide.subtitle}</p>
            </div>
          </div>
        ))}
        
        {/* Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-white w-8' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Resumo Analytics */}
      <AnalyticsSummary />

      {/* Acessos Rápidos */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Acessos Rápidos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Dashboard */}
          <Link href="/dashboard">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop"
                  alt="Dashboard"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Dashboard</CardTitle>
                <CardDescription className="text-gray-300">
                  Visão geral com gráficos e transações recentes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Transações */}
          <Link href="/transactions">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=400&fit=crop"
                  alt="Transações"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Transações</CardTitle>
                <CardDescription className="text-gray-300">
                  Gerencie todas as suas receitas e despesas.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Previsões */}
          <Link href="/forecasts">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop"
                  alt="Previsões"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Previsões</CardTitle>
                <CardDescription className="text-gray-300">
                  Planeje seus gastos e receitas futuras.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Análise Mensal */}
          <Link href="/monthly-analysis">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop"
                  alt="Análise Mensal"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Análise Mensal</CardTitle>
                <CardDescription className="text-gray-300">
                  Compare seu desempenho financeiro mês a mês.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Previsto vs. Realizado */}
          <Link href="/previsto-vs-realizado">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&h=400&fit=crop"
                  alt="Previsto vs Realizado"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Previsto vs. Realizado</CardTitle>
                <CardDescription className="text-gray-300">
                  Veja se seu planejamento está alinhado com a realidade.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Investimentos */}
          <Link href="/investments">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop"
                  alt="Investimentos"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Investimentos</CardTitle>
                <CardDescription className="text-gray-300">
                  Acompanhe seus ativos de renda fixa e variável.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Metas Financeiras */}
          <Link href="/financial-goals">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop"
                  alt="Metas Financeiras"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Metas Financeiras</CardTitle>
                <CardDescription className="text-gray-300">
                  Crie e acompanhe seus objetivos de longo prazo.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Planejamento Financeiro */}
          <Link href="/planejamento-financeiro">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop"
                  alt="Planejamento Financeiro"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Planejamento Financeiro</CardTitle>
                <CardDescription className="text-gray-300">
                  Defina um plano, simule cenários e acompanhe aderência ao longo do tempo.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Contas Bancárias */}
          <Link href="/bank-accounts">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=600&h=400&fit=crop"
                  alt="Contas Bancárias"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Contas Bancárias</CardTitle>
                <CardDescription className="text-gray-300">
                  Cadastre e gerencie suas contas correntes e poupanças.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Cartões de Crédito */}
          <Link href="/credit-cards">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=600&h=400&fit=crop"
                  alt="Cartões de Crédito"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Cartões de Crédito</CardTitle>
                <CardDescription className="text-gray-300">
                  Organize as faturas e limites dos seus cartões.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Veículos */}
          <Link href="/vehicles">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&h=400&fit=crop"
                  alt="Veículos"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Veículos</CardTitle>
                <CardDescription className="text-gray-300">
                  Controle os gastos com abastecimento e manutenção.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Importar Dados */}
          <Link href="/import">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=600&h=400&fit=crop"
                  alt="Importar Dados"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Importar Dados</CardTitle>
                <CardDescription className="text-gray-300">
                  Importe transações em massa a partir de arquivos CSV.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Configurações */}
          <Link href="/settings">
            <Card className="group hover:shadow-xl transition-all cursor-pointer overflow-hidden h-full">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&h=400&fit=crop"
                  alt="Configurações"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              <CardHeader className="relative -mt-20 z-10">
                <CardTitle className="text-white text-2xl mb-2">Configurações</CardTitle>
                <CardDescription className="text-gray-300">
                  Configure backups, temas e outras preferências.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="link" className="text-blue-400 p-0">
                  Acessar →
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
