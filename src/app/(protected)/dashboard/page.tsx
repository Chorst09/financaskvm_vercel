'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Scale, Wallet } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Importar componentes de dashboard
import { AiTips } from '@/components/dashboard/ai-tips';
import { SpendingVisualization } from '@/components/dashboard/spending-visualization';
import { CreditCardLimitsOverview } from '@/components/dashboard/credit-card-limits-overview';
import { UpcomingCreditCardBills } from '@/components/dashboard/upcoming-credit-card-bills';
import { CreditCardForecastChart } from '@/components/dashboard/credit-card-forecast-chart';
import { CreditCardSpendingComparison } from '@/components/dashboard/credit-card-spending-comparison';
import { CurrentBalanceChart } from '@/components/dashboard/current-balance-chart';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  if (!session) {
    return null;
  }

  const changeMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  return (
    <div className="w-full p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-green-600">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral das suas finanças</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border rounded-lg p-1 bg-muted">
            <Button variant="ghost" size="icon" onClick={() => changeMonth('prev')}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="w-40 text-center font-semibold capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button variant="ghost" size="icon" onClick={() => changeMonth('next')}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          
          <Button>
            Adicionar Transação
          </Button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Receita do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">R$ 16.015,27</div>
            <p className="text-xs text-green-600 mt-1">Total em novembro</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Despesa do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">R$ 14.202,44</div>
            <p className="text-xs text-red-600 mt-1">Total em novembro</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Scale className="h-4 w-4" />
              Balanço do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">R$ 1.812,83</div>
            <p className="text-xs text-blue-600 mt-1">Receitas - Despesas no período</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Saldo Acumulado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">R$ 2.586,76</div>
            <p className="text-xs text-purple-600 mt-1">Saldo anterior + balanço atual</p>
          </CardContent>
        </Card>
      </div>

      {/* Dicas e Alertas IA */}
      <AiTips />

      {/* Gráficos Principais */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Visualização de Despesas
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Seus hábitos de consumo por categoria
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Importe seus dados para ver o gráfico
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Histórico do Saldo
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Evolução do saldo baseada nas transações
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Importe seus dados para ver o gráfico
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cartões de Crédito */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CreditCardLimitsOverview />
        <UpcomingCreditCardBills />
      </div>

      {/* Previsões e Comparações */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CreditCardForecastChart />
        <CreditCardSpendingComparison />
      </div>
    </div>
  );
}
