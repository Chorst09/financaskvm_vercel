import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

interface BudgetSummaryCardProps {
  totalPlanned: number;
  totalSpent: number;
}

export function BudgetSummaryCard({ totalPlanned, totalSpent }: BudgetSummaryCardProps) {
  const remaining = totalPlanned - totalSpent;
  const progress = totalPlanned > 0 ? (totalSpent / totalPlanned) * 100 : (totalSpent > 0 ? 101 : 0);

  const isOverBudget = remaining < 0;

  let progressColor = 'bg-primary';
  if (progress > 100) {
    progressColor = 'bg-red-500';
  } else if (progress > 80) {
    progressColor = 'bg-yellow-500';
  }

  return (
    <div className="p-4 border rounded-lg bg-muted/50 mb-4">
      <h3 className="text-md font-semibold mb-3 text-center">Resumo do Mês</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span>Orçado:</span><span className="font-medium">{formatCurrency(totalPlanned)}</span></div>
        <div className="flex justify-between"><span>Gasto:</span><span className={cn("font-medium", isOverBudget && "text-red-500")}>{formatCurrency(totalSpent)}</span></div>
        <div className="flex justify-between font-bold pt-1 border-t mt-2"><span>Saldo:</span><span className={cn(isOverBudget ? "text-red-500" : "text-green-600")}>{formatCurrency(remaining)}</span></div>
      </div>
      <Progress value={Math.min(progress, 100)} className="h-2 mt-4" indicatorClassName={progressColor} />
    </div>
  );
}