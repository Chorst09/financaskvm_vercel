'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MonthlyBudget, Category } from '@/lib/types';
import { useBudgets } from '@/hooks/useBudgets';
import { useToast } from '@/hooks/use-toast';

const budgetFormSchema = z.object({
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
  plannedAmount: z.coerce
    .number({ invalid_type_error: 'O valor deve ser um número.' })
    .min(0, 'O valor não pode ser negativo.'),
});

type BudgetFormData = z.infer<typeof budgetFormSchema>;

interface BudgetEditModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  budget: MonthlyBudget | null;
  categories: Category[];
  planId: string;
  month: string; // "YYYY-MM"
  year: number;
  monthNum: number;
}

export function BudgetEditModal({
  isOpen,
  onOpenChange,
  budget,
  categories,
  planId,
  month,
  year,
  monthNum,
}: BudgetEditModalProps) {
  const { toast } = useToast();
  const { setBudget, isSaving } = useBudgets(year, monthNum);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetFormSchema),
  });

  React.useEffect(() => {
    if (isOpen) {
      reset({
        categoryId: budget?.categoryId || '',
        plannedAmount: budget?.plannedAmount || 0,
      });
    }
  }, [isOpen, budget, reset]);

  const onSubmit = (data: BudgetFormData) => {
    setBudget(
      {
        planId,
        month,
        categoryId: data.categoryId,
        plannedAmount: data.plannedAmount,
      },
      {
        onSuccess: () => {
          toast({ title: 'Sucesso!', description: 'Orçamento salvo com sucesso.' });
          onOpenChange(false);
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: 'Erro ao salvar',
            description: error.message || 'Não foi possível salvar o orçamento.',
          });
        },
      }
    );
  };

  const isEditing = !!budget;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Orçamento' : 'Adicionar Orçamento'}</DialogTitle>
          <DialogDescription>
            Defina o valor planejado para uma categoria neste mês.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="categoryId" className="text-right">
              Categoria
            </Label>
            <div className="col-span-3">
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId && (
                <p className="text-sm text-red-500 mt-1">{errors.categoryId.message}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="plannedAmount" className="text-right">
              Valor (R$)
            </Label>
            <Input
              id="plannedAmount"
              type="number"
              step="0.01"
              className="col-span-3"
              {...register('plannedAmount')}
            />
            {errors.plannedAmount && (
              <p className="col-span-3 col-start-2 text-sm text-red-500 mt-1">
                {errors.plannedAmount.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Salvando...' : 'Salvar Orçamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}