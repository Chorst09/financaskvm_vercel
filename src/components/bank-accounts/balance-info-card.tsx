"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, TrendingUp, TrendingDown, Clock, AlertTriangle } from 'lucide-react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useToast } from '@/hooks/use-toast';

interface BalanceInfoCardProps {
  accountId: string;
  accountName: string;
  currentBalance: number;
  accountLimit?: number;
}

export function BalanceInfoCard({ 
  accountId, 
  accountName, 
  currentBalance, 
  accountLimit 
}: BalanceInfoCardProps) {
  const [balanceInfo, setBalanceInfo] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const { recalculateBalances, getBalanceInfo } = useBankAccounts();
  const { toast } = useToast();

  const loadBalanceInfo = React.useCallback(async () => {
    setLoading(true);
    try {
      const info = await getBalanceInfo(accountId, 30);
      setBalanceInfo(info);
    } catch (error) {
      console.error('Erro ao carregar informações de saldo:', error);
    } finally {
      setLoading(false);
    }
  }, [accountId, getBalanceInfo]);

  React.useEffect(() => {
    loadBalanceInfo();
  }, [loadBalanceInfo]);

  const handleRecalculateBalance = async () => {
    try {
      setLoading(true);
      await recalculateBalances(accountId);
      await loadBalanceInfo();
      toast({
        title: "Saldo recalculado",
        description: "O saldo da conta foi recalculado com base nas transações.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível recalcular o saldo da conta.",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const isNegative = currentBalance < 0;
  const isOverLimit = accountLimit && currentBalance < -accountLimit;
  const limitUsage = accountLimit ? Math.abs(Math.min(0, currentBalance)) : 0;
  const limitUsagePercentage = accountLimit ? (limitUsage / accountLimit) * 100 : 0;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base font-medium">{accountName}</CardTitle>
          <CardDescription>Informações de saldo</CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRecalculateBalance}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Recalcular
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Saldo Atual */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Saldo Atual:</span>
          <span className={`text-lg font-bold ${isNegative ? 'text-red-600' : 'text-green-600'}`}>
            {formatCurrency(currentBalance)}
          </span>
        </div>

        {/* Limite da Conta */}
        {accountLimit && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Limite Disponível:</span>
                <span className="text-sm">
                  {formatCurrency(accountLimit - limitUsage)}
                </span>
              </div>
              
              {limitUsage > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span>Uso do limite:</span>
                    <span>{limitUsagePercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        limitUsagePercentage > 80 ? 'bg-red-500' : 
                        limitUsagePercentage > 50 ? 'bg-yellow-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.min(limitUsagePercentage, 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {isOverLimit && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Limite excedido!</span>
                </div>
              )}
            </div>
          </>
        )}

        {/* Informações Projetadas */}
        {balanceInfo && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Saldo Projetado (30 dias):</span>
                <span className={`text-sm font-medium ${
                  balanceInfo.projectedBalance < currentBalance ? 'text-red-600' : 'text-green-600'
                }`}>
                  {formatCurrency(balanceInfo.projectedBalance)}
                </span>
              </div>

              {balanceInfo.pendingTransactions !== 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Transações pendentes:
                  </span>
                  <span className={`text-sm ${
                    balanceInfo.pendingTransactions > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(balanceInfo.pendingTransactions)}
                  </span>
                </div>
              )}

              {balanceInfo.balanceChange !== 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Variação esperada:</span>
                  <Badge variant={balanceInfo.balanceChange > 0 ? "default" : "destructive"}>
                    {balanceInfo.balanceChange > 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {formatCurrency(Math.abs(balanceInfo.balanceChange))}
                  </Badge>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}