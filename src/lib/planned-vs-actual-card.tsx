import { MonthlyBudget } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

// Supondo que você tenha uma função utilitária para formatar moeda
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

interface PlannedVsActualCardProps {
  budget: MonthlyBudget;
  onClick: () => void;
}

export function PlannedVsActualCard({ budget, onClick }: PlannedVsActualCardProps) {
  const isOverBudget = budget.remainingAmount < 0;
  
  let progressColor = 'bg-primary';
  if (budget.progress > 100) {
    progressColor = 'bg-red-500';
  } else if (budget.progress > 80) {
    progressColor = 'bg-yellow-500';
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        "p-4 border rounded-lg shadow-sm text-left w-full transition-all hover:shadow-md hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      )}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="font-semibold">{budget.categoryName}</span>
        <span className={`font-bold text-sm ${isOverBudget ? 'text-red-500' : 'text-muted-foreground'}`}>
          {formatCurrency(budget.actualAmount)} / {formatCurrency(budget.plannedAmount)}
        </span>
      </div>
      <Progress value={Math.min(budget.progress, 100)} className="h-2" indicatorClassName={progressColor} />
      <div className="text-sm text-muted-foreground mt-2 text-right">
        {isOverBudget ? `${formatCurrency(Math.abs(budget.remainingAmount))} acima` : `${formatCurrency(budget.remainingAmount)} restantes`}
      </div>
    </button>
  );
}