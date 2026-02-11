'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, DollarSign, Percent, Calendar, TrendingUp, Info, Settings } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CalculationResult {
  monthlyRate: number;
  annualRate: number;
  originalValue: number;
  totalToPay: number;
  totalInterest: number;
  installmentValue: number;
  installments: number;
  downPayment: number;
}

interface CustomCalculationResult {
  originalValue: number;
  monthlyRate: number;
  annualRate: number;
  installments: number;
  downPayment: number;
  financedValue: number;
  installmentValue: number;
  totalToPay: number;
  totalInterest: number;
}

export default function InterestCalculatorPage() {
  // Estados para o modo "Descobrir Taxa"
  const [originalValue, setOriginalValue] = useState<string>('3590');
  const [installmentValue, setInstallmentValue] = useState<string>('450');
  const [installments, setInstallments] = useState<string>('10');
  const [downPayment, setDownPayment] = useState<string>('0');
  const [result, setResult] = useState<CalculationResult | null>(null);

  // Estados para o modo "Taxa Personalizada"
  const [customOriginalValue, setCustomOriginalValue] = useState<string>('10000');
  const [customMonthlyRate, setCustomMonthlyRate] = useState<string>('2.5');
  const [customInstallments, setCustomInstallments] = useState<string>('12');
  const [customDownPayment, setCustomDownPayment] = useState<string>('0');
  const [customResult, setCustomResult] = useState<CustomCalculationResult | null>(null);

  // Função para calcular juros usando o método de equivalência de fluxos de caixa
  const calculateInterest = () => {
    const original = parseFloat(originalValue) || 0;
    const installment = parseFloat(installmentValue) || 0;
    const numInstallments = parseInt(installments) || 0;
    const down = parseFloat(downPayment) || 0;

    if (original <= 0 || installment <= 0 || numInstallments <= 0) {
      setResult(null);
      return;
    }

    // Valor financiado (valor original - entrada)
    const financedValue = original - down;
    
    // Total a pagar (parcelas)
    const totalToPay = installment * numInstallments;
    
    // Juros totais
    const totalInterest = totalToPay - financedValue;
    
    // Cálculo da taxa de juros mensal usando aproximação
    // PV = PMT * [(1 - (1 + i)^-n) / i]
    // Onde: PV = Valor Presente, PMT = Parcela, i = taxa mensal, n = número de parcelas
    
    let monthlyRate = 0;
    if (financedValue > 0 && totalToPay > financedValue) {
      // Aproximação inicial
      monthlyRate = (totalToPay / financedValue - 1) / numInstallments;
      
      // Refinamento usando método iterativo (Newton-Raphson simplificado)
      for (let iteration = 0; iteration < 10; iteration++) {
        const factor = Math.pow(1 + monthlyRate, -numInstallments);
        const pv = installment * (1 - factor) / monthlyRate;
        const error = pv - financedValue;
        
        if (Math.abs(error) < 0.01) break;
        
        // Ajuste da taxa
        const derivative = installment * (numInstallments * factor / (1 + monthlyRate) - (1 - factor) / (monthlyRate * monthlyRate));
        monthlyRate = monthlyRate - error / derivative;
        
        if (monthlyRate < 0) monthlyRate = 0.001;
        if (monthlyRate > 1) monthlyRate = 0.999;
      }
    }
    
    // Taxa anual equivalente
    const annualRate = Math.pow(1 + monthlyRate, 12) - 1;

    setResult({
      monthlyRate: monthlyRate * 100,
      annualRate: annualRate * 100,
      originalValue: original,
      totalToPay: totalToPay,
      totalInterest: totalInterest,
      installmentValue: installment,
      installments: numInstallments,
      downPayment: down
    });
  };

  // Função para calcular com taxa personalizada
  const calculateCustomInterest = () => {
    const original = parseFloat(customOriginalValue) || 0;
    const monthlyRate = parseFloat(customMonthlyRate) / 100 || 0;
    const numInstallments = parseInt(customInstallments) || 0;
    const down = parseFloat(customDownPayment) || 0;

    if (original <= 0 || monthlyRate < 0 || numInstallments <= 0) {
      setCustomResult(null);
      return;
    }

    // Valor financiado (valor original - entrada)
    const financedValue = original - down;
    
    if (financedValue <= 0) {
      setCustomResult(null);
      return;
    }

    // Cálculo da parcela usando a fórmula do sistema francês (Price)
    // PMT = PV * [i * (1 + i)^n] / [(1 + i)^n - 1]
    let installmentValue = 0;
    
    if (monthlyRate === 0) {
      // Se não há juros, divide igualmente
      installmentValue = financedValue / numInstallments;
    } else {
      const factor = Math.pow(1 + monthlyRate, numInstallments);
      installmentValue = financedValue * (monthlyRate * factor) / (factor - 1);
    }
    
    // Total a pagar
    const totalToPay = installmentValue * numInstallments;
    
    // Juros totais
    const totalInterest = totalToPay - financedValue;
    
    // Taxa anual equivalente
    const annualRate = Math.pow(1 + monthlyRate, 12) - 1;

    setCustomResult({
      originalValue: original,
      monthlyRate: monthlyRate * 100,
      annualRate: annualRate * 100,
      installments: numInstallments,
      downPayment: down,
      financedValue: financedValue,
      installmentValue: installmentValue,
      totalToPay: totalToPay,
      totalInterest: totalInterest
    });
  };

  // Recalcular automaticamente quando os valores mudarem
  useEffect(() => {
    calculateInterest();
  }, [originalValue, installmentValue, installments, downPayment]);

  useEffect(() => {
    calculateCustomInterest();
  }, [customOriginalValue, customMonthlyRate, customInstallments, customDownPayment]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
          <Calculator className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
          <h1 className="text-2xl sm:text-3xl font-bold">Calculadora de Juros</h1>
        </div>
        <p className="text-muted-foreground text-sm sm:text-base lg:text-lg px-2">
          Calcule juros reais ou simule financiamentos com taxa personalizada
        </p>
      </div>

      <Tabs defaultValue="discover" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger value="discover" className="flex items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm">
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden xs:inline">Descobrir Taxa</span>
            <span className="xs:hidden">Taxa Real</span>
          </TabsTrigger>
          <TabsTrigger value="custom" className="flex items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm">
            <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden xs:inline">Taxa Personalizada</span>
            <span className="xs:hidden">Simular</span>
          </TabsTrigger>
        </TabsList>

        {/* Aba 1: Descobrir Taxa de Juros */}
        <TabsContent value="discover" className="space-y-4 sm:space-y-6">
          <div className="text-center mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-semibold text-blue-600">Descubra a Taxa de Juros Real</h2>
            <p className="text-muted-foreground text-sm sm:text-base px-2">Informe o valor à vista e das parcelas para descobrir os juros</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Formulário de Entrada */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-green-600 text-base sm:text-lg">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" />
              Dados da Compra
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="originalValue" className="text-sm sm:text-base">Valor à Vista (R$)</Label>
              <Input
                id="originalValue"
                type="number"
                value={originalValue}
                onChange={(e) => setOriginalValue(e.target.value)}
                placeholder="3590"
                className="text-base sm:text-lg h-10 sm:h-12"
              />
            </div>

            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="installmentValue" className="text-sm sm:text-base">Valor da Parcela (R$)</Label>
              <Input
                id="installmentValue"
                type="number"
                value={installmentValue}
                onChange={(e) => setInstallmentValue(e.target.value)}
                placeholder="450"
                className="text-base sm:text-lg h-10 sm:h-12"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="installments" className="text-sm sm:text-base">Nº Parcelas</Label>
                <Input
                  id="installments"
                  type="number"
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                  placeholder="10"
                  className="text-base sm:text-lg h-10 sm:h-12"
                />
              </div>

              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="downPayment" className="text-sm sm:text-base">Entrada (Opcional)</Label>
                <Input
                  id="downPayment"
                  type="number"
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                  placeholder="0"
                  className="text-base sm:text-lg h-10 sm:h-12"
                />
              </div>
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                O cálculo é feito automaticamente conforme você edita os valores.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Resultado da Análise */}
        {result && (
          <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-white border-blue-200 dark:border-slate-700">
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-300 text-base sm:text-lg">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
                Resultado da Análise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4">
              {/* Taxas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-blue-100 dark:bg-slate-800 p-3 sm:p-4 rounded-lg text-center">
                  <div className="text-xs sm:text-sm text-blue-700 dark:text-slate-400 mb-1">TAXA MENSAL</div>
                  <div className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                    {formatPercentage(result.monthlyRate)}
                  </div>
                </div>
                <div className="bg-blue-100 dark:bg-slate-800 p-3 sm:p-4 rounded-lg text-center">
                  <div className="text-xs sm:text-sm text-blue-700 dark:text-slate-400 mb-1">TAXA ANUAL</div>
                  <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {formatPercentage(result.annualRate)}
                  </div>
                </div>
              </div>

              {/* Valores */}
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 dark:text-slate-300 text-sm sm:text-base">Valor à vista:</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{formatCurrency(result.originalValue)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 dark:text-slate-300 text-sm sm:text-base">Total a pagar (parcelado):</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{formatCurrency(result.totalToPay)}</span>
                </div>
                <div className="flex justify-between items-center bg-red-100 dark:bg-red-900/30 p-2 sm:p-3 rounded-lg">
                  <span className="text-red-700 dark:text-red-300 font-medium text-sm sm:text-base">Juros pagos (Custo extra):</span>
                  <span className="font-bold text-red-600 dark:text-red-400 text-base sm:text-lg">{formatCurrency(result.totalInterest)}</span>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 mt-4">
                *Cálculo baseado no método de equivalência de fluxos de caixa.
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Resumo da Operação */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Resumo da Operação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {result.installments}x de {formatCurrency(result.installmentValue)}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Você paga</div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-red-600">
                  +{formatPercentage((result.totalToPay / result.originalValue - 1) * 100)}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Diferença Total</div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {formatPercentage(result.annualRate)} a.a.
                </div>
                <div className="text-sm text-muted-foreground mt-1">Coeficiente CET (Estimado)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
        </TabsContent>

        {/* Aba 2: Taxa Personalizada */}
        <TabsContent value="custom" className="space-y-4 sm:space-y-6">
          <div className="text-center mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-semibold text-green-600">Calcular com Taxa Personalizada</h2>
            <p className="text-muted-foreground text-sm sm:text-base px-2">Defina a taxa de juros e veja o valor das parcelas</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
            {/* Formulário de Entrada - Taxa Personalizada */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <Settings className="h-5 w-5" />
                  Configurar Financiamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customOriginalValue">Valor Total (R$)</Label>
                  <Input
                    id="customOriginalValue"
                    type="number"
                    value={customOriginalValue}
                    onChange={(e) => setCustomOriginalValue(e.target.value)}
                    placeholder="10000"
                    className="text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customMonthlyRate">Taxa de Juros Mensal (%)</Label>
                  <Input
                    id="customMonthlyRate"
                    type="number"
                    step="0.01"
                    value={customMonthlyRate}
                    onChange={(e) => setCustomMonthlyRate(e.target.value)}
                    placeholder="2.5"
                    className="text-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customInstallments">Nº Parcelas</Label>
                    <Input
                      id="customInstallments"
                      type="number"
                      value={customInstallments}
                      onChange={(e) => setCustomInstallments(e.target.value)}
                      placeholder="12"
                      className="text-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customDownPayment">Entrada (Opcional)</Label>
                    <Input
                      id="customDownPayment"
                      type="number"
                      value={customDownPayment}
                      onChange={(e) => setCustomDownPayment(e.target.value)}
                      placeholder="0"
                      className="text-lg"
                    />
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    O cálculo usa o sistema francês (Price) - parcelas fixas.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* Resultado da Simulação */}
            {customResult && (
              <Card className="bg-gradient-to-br from-white to-green-50 dark:from-green-900 dark:to-emerald-800 text-slate-900 dark:text-white border-green-200 dark:border-green-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-300">
                    <Calculator className="h-5 w-5" />
                    Resultado da Simulação
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Valor da Parcela em Destaque */}
                  <div className="bg-green-100 dark:bg-green-800 p-6 rounded-lg text-center">
                    <div className="text-sm text-green-700 dark:text-green-300 mb-2">VALOR DA PARCELA</div>
                    <div className="text-4xl font-bold text-green-600 dark:text-white">
                      {formatCurrency(customResult.installmentValue)}
                    </div>
                    <div className="text-sm text-green-700 dark:text-green-300 mt-1">
                      {customResult.installments}x sem entrada
                    </div>
                  </div>

                  {/* Taxas */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-100 dark:bg-green-800 p-4 rounded-lg text-center">
                      <div className="text-sm text-green-700 dark:text-green-300 mb-1">TAXA MENSAL</div>
                      <div className="text-xl font-bold text-green-600 dark:text-green-200">
                        {formatPercentage(customResult.monthlyRate)}
                      </div>
                    </div>
                    <div className="bg-green-100 dark:bg-green-800 p-4 rounded-lg text-center">
                      <div className="text-sm text-green-700 dark:text-green-300 mb-1">TAXA ANUAL</div>
                      <div className="text-xl font-bold text-blue-600 dark:text-blue-300">
                        {formatPercentage(customResult.annualRate)}
                      </div>
                    </div>
                  </div>

                  {/* Valores Detalhados */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 dark:text-green-300">Valor total:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(customResult.originalValue)}</span>
                    </div>
                    {customResult.downPayment > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-700 dark:text-green-300">Entrada:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(customResult.downPayment)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 dark:text-green-300">Valor financiado:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(customResult.financedValue)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 dark:text-green-300">Total das parcelas:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(customResult.totalToPay)}</span>
                    </div>
                    <div className="flex justify-between items-center bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
                      <span className="text-orange-700 dark:text-orange-300 font-medium">Juros totais:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400 text-lg">{formatCurrency(customResult.totalInterest)}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-green-400 mt-4">
                    *Sistema Francês (Price) - Parcelas fixas com juros compostos.
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Resumo da Simulação */}
          {customResult && (
            <Card>
              <CardHeader>
                <CardTitle>Resumo da Simulação</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-green-600">
                      {formatCurrency(customResult.installmentValue)}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Valor da Parcela</div>
                  </div>
                  
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {formatPercentage(customResult.monthlyRate)} a.m.
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Taxa Mensal</div>
                  </div>
                  
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(customResult.totalInterest)}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Juros Totais</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}