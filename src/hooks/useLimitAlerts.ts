import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface BankAccount {
  id: string;
  bankName: string;
  balance: number;
  accountLimit?: number;
}

export function useLimitAlerts(accounts: BankAccount[]) {
  const { toast } = useToast();

  useEffect(() => {
    if (!accounts || accounts.length === 0) return;

    // Verificar contas que estão usando limite
    accounts.forEach(account => {
      if (!account.accountLimit || account.accountLimit <= 0) return;
      
      const isNegative = account.balance < 0;
      if (!isNegative) return;

      const limitUsed = Math.abs(account.balance);
      const limitUsagePercentage = (limitUsed / account.accountLimit) * 100;

      // Alerta crítico - limite quase esgotado (>90%)
      if (limitUsagePercentage > 90) {
        const availableLimit = account.accountLimit - limitUsed;
        
        if (availableLimit <= 0) {
          // Limite completamente esgotado
          toast({
            variant: "destructive",
            title: "🚨 Limite Esgotado!",
            description: `A conta "${account.bankName}" esgotou seu limite de R$ ${account.accountLimit.toFixed(2)}.`,
            duration: 10000, // 10 segundos
          });
        } else {
          // Limite crítico
          toast({
            variant: "destructive",
            title: "⚠️ Limite Crítico!",
            description: `A conta "${account.bankName}" está usando ${limitUsagePercentage.toFixed(1)}% do limite. Restam apenas R$ ${availableLimit.toFixed(2)}.`,
            duration: 8000, // 8 segundos
          });
        }
      }
      // Alerta de atenção - limite alto (>70%)
      else if (limitUsagePercentage > 70) {
        const availableLimit = account.accountLimit - limitUsed;
        toast({
          title: "⚠️ Atenção ao Limite",
          description: `A conta "${account.bankName}" está usando ${limitUsagePercentage.toFixed(1)}% do limite. Disponível: R$ ${availableLimit.toFixed(2)}.`,
          duration: 5000, // 5 segundos
        });
      }
      // Alerta informativo - começou a usar limite (>0%)
      else if (limitUsagePercentage > 0) {
        const availableLimit = account.accountLimit - limitUsed;
        toast({
          title: "💡 Usando Limite da Conta",
          description: `A conta "${account.bankName}" está no negativo. Usando R$ ${limitUsed.toFixed(2)} do limite de R$ ${account.accountLimit.toFixed(2)}.`,
          duration: 4000, // 4 segundos
        });
      }
    });
  }, [accounts, toast]);

  // Função para verificar se há contas críticas
  const getCriticalAccounts = () => {
    return accounts.filter(account => {
      if (!account.accountLimit || account.accountLimit <= 0 || account.balance >= 0) return false;
      
      const limitUsed = Math.abs(account.balance);
      const limitUsagePercentage = (limitUsed / account.accountLimit) * 100;
      return limitUsagePercentage > 90;
    });
  };

  // Função para verificar se há contas usando limite
  const getAccountsUsingLimit = () => {
    return accounts.filter(account => {
      return account.accountLimit && account.accountLimit > 0 && account.balance < 0;
    });
  };

  return {
    criticalAccounts: getCriticalAccounts(),
    accountsUsingLimit: getAccountsUsingLimit(),
  };
}