"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, Target, PiggyBank, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const slides = [
    {
      title: 'Bem-vindo ao Finanças em Mãos',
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

  const analyticsCards = [
    {
      title: 'Precisão das Previsões',
      value: '87.3%',
      status: 'Excelente',
      icon: Target,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Economia Este Mês',
      value: 'R$ 1.247',
      status: 'Em Progresso',
      subtitle: '62% da meta (R$ 2.000)',
      icon: PiggyBank,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Categorias Controladas',
      value: '4/5',
      status: 'Bom',
      subtitle: '80% sob controle',
      icon: BarChart3,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Tendência Mensal',
      value: '+12.5%',
      status: 'Atenção',
      subtitle: 'vs mês anterior',
      icon: TrendingUp,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      textColor: 'text-red-600 dark:text-red-400'
    }
  ];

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
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-blue-600" />
              Resumo Analytics
            </h2>
            <p className="text-muted-foreground">
              Principais métricas e insights dos seus dados financeiros
            </p>
          </div>
          <Link href="/analytics">
            <Button>Ver Detalhes</Button>
          </Link>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Card
                key={index}
                className={`${card.bgColor} border-2 hover:shadow-lg transition-shadow cursor-pointer`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {card.title}
                    </CardTitle>
                    <Icon className={`h-5 w-5 ${card.textColor}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={`text-3xl font-bold ${card.textColor} mb-2`}>
                    {card.value}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${card.textColor}`}>
                      {card.status}
                    </span>
                    {card.subtitle && (
                      <span className="text-xs text-muted-foreground">
                        {card.subtitle}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Tendência de Gastos e Distribuição por Categoria */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tendência de Gastos (6 meses)</CardTitle>
            <CardDescription>Evolução dos seus gastos mensais</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Gráfico de tendência será exibido aqui
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Categoria</CardTitle>
            <CardDescription>Onde seu dinheiro está sendo gasto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Gráfico de pizza será exibido aqui
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
