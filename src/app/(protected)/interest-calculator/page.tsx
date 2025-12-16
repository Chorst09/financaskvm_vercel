'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calculator, DollarSign, Percent, Calendar, TrendingUp, Info } from 'lucide-react';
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

export default function InterestCalculatorPage() {
  const [originalValue, setOriginalValue] = useState<string>('3590');
  const [installmentValue, setInstallmentValue] = useState<string>('450');
  const [installments, setInstallments] = useState<string>('10');
  const [downPayment, setDownPayment] = useState<string>('0');
  const [result, setResult] = useState<CalculationResult | null>(null);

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

  // Recalcular automaticamente quando os valores mudarem
  useEffect(() => {
    calculateInterest();
  }, [originalValue, installmentValue, installments, downPayment]);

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
    <div className="w-full p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Calculator className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Calculadora de Juros Reais</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Descubra a taxa de juros escondida no parcelamento
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário de Entrada */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <DollarSign className="h-5 w-5" />
              Dados da Compra
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="originalValue">Valor à Vista (R$)</Label>
              <Input
                id="originalValue"
                type="number"
                value={originalValue}
                onChange={(e) => setOriginalValue(e.target.value)}
                placeholder="3590"
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="installmentValue">Valor da Parcela (R$)</Label>
              <Input
                id="installmentValue"
                type="number"
                value={installmentValue}
                onChange={(e) => setInstallmentValue(e.target.value)}
                placeholder="450"
                className="text-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="installments">Nº Parcelas</Label>
                <Input
                  id="installments"
                  type="number"
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                  placeholder="10"
                  className="text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="downPayment">Entrada (Opcional)</Label>
                <Input
                  id="downPayment"
                  type="number"
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                  placeholder="0"
                  className="text-lg"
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
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-300">
                <TrendingUp className="h-5 w-5" />
                Resultado da Análise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Taxas */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 p-4 rounded-lg text-center">
                  <div className="text-sm text-slate-400 mb-1">TAXA MENSAL</div>
                  <div className="text-2xl font-bold text-green-400">
                    {formatPercentage(result.monthlyRate)}
                  </div>
                </div>
                <div className="bg-slate-800 p-4 rounded-lg text-center">
                  <div className="text-sm text-slate-400 mb-1">TAXA ANUAL</div>
                  <div className="text-2xl font-bold text-blue-400">
                    {formatPercentage(result.annualRate)}
                  </div>
                </div>
              </div>

              {/* Valores */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Valor à vista:</span>
                  <span className="font-semibold">{formatCurrency(result.originalValue)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Total a pagar (parcelado):</span>
                  <span className="font-semibold">{formatCurrency(result.totalToPay)}</span>
                </div>
                <div className="flex justify-between items-center bg-red-900/30 p-3 rounded-lg">
                  <span className="text-red-300 font-medium">Juros pagos (Custo extra):</span>
                  <span className="font-bold text-red-400 text-lg">{formatCurrency(result.totalInterest)}</span>
                </div>
              </div>

              <div className="text-xs text-slate-400 mt-4">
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
    </div>
  );
}