"use client";

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingUp, Target } from 'lucide-react';

export default function FinancialPlanningPage() {
  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start gap-3">
        <div className="p-3 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-900/20 dark:to-blue-900/20">
          <TrendingUp className="h-6 w-6 text-sky-700 dark:text-sky-300" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-sky-700 dark:text-sky-300">Planejamento Financeiro</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Módulo independente de <strong>Metas Financeiras</strong>. Aqui vamos concentrar visão de plano, regras e projeções.
          </p>
        </div>
      </div>

      <Card className="border-l-4 border-l-sky-500">
        <CardHeader>
          <CardTitle className="font-headline">Em construção</CardTitle>
          <CardDescription>
            Esta tela foi criada separadamente para não confundir com o módulo de metas. Próximo passo: definir o escopo exato
            do Planejamento Financeiro (orçamento mensal, plano de poupança, projeções, alocação, etc.).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Link href="/financial-goals">
            <Button variant="secondary" className="w-full sm:w-auto">
              <Target className="mr-2 h-4 w-4" />
              Ir para Metas Financeiras
            </Button>
          </Link>
          <Link href="/monthly-analysis">
            <Button variant="outline" className="w-full sm:w-auto">
              Ver Análise Mensal
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

