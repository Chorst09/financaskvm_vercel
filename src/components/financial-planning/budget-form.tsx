"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Category } from '@/lib/api-client';
import type { FinancialPlanBudgetDB } from '@/hooks/useFinancialPlanBudgetsDB';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, { message: 'Use o formato YYYY-MM' });

const formSchema = z.object({
  month: monthSchema,
  categoryId: z.string().min(1, { message: 'Categoria é obrigatória.' }),
  plannedAmount: z.coerce.number().min(0, { message: 'Valor não pode ser negativo.' }),
  notes: z.string().max(500).optional(),
});

interface BudgetFormProps {
  month: string; // YYYY-MM
  categories: Category[];
  initialData?: FinancialPlanBudgetDB | null;
  onSubmitSuccess?: () => void;
  onUpsert: (data: { month: string; categoryId: string; plannedAmount: number; notes?: string }) => Promise<boolean> | boolean;
}

export function BudgetForm({ month, categories, initialData, onSubmitSuccess, onUpsert }: BudgetFormProps) {
  const { toast } = useToast();

  const defaultValues = React.useMemo(() => {
    if (initialData) {
      return {
        month: initialData.month,
        categoryId: initialData.categoryId,
        plannedAmount: initialData.plannedAmount,
        notes: initialData.notes || '',
      };
    }
    return {
      month,
      categoryId: '',
      plannedAmount: 0,
      notes: '',
    };
  }, [initialData, month]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const ok = await onUpsert({
        month: values.month,
        categoryId: values.categoryId,
        plannedAmount: values.plannedAmount,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      });

      if (!ok) {
        toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível salvar o orçamento.' });
        return;
      }

      toast({ title: 'Sucesso!', description: 'Orçamento salvo.' });
      onSubmitSuccess?.();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível salvar o orçamento.' });
      console.error('Failed to save budget', error);
    }
  }

  const sortedCategories = React.useMemo(() => {
    const next = [...categories];
    next.sort((a, b) => {
      if (a.type !== b.type) return a.type.localeCompare(b.type);
      return a.name.localeCompare(b.name);
    });
    return next;
  }, [categories]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="month"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mês</FormLabel>
              <FormControl>
                <Input type="month" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoria</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {sortedCategories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name} ({cat.type === 'expense' ? 'Despesa' : 'Receita'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="plannedAmount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor Planejado (R$)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="500.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações (opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex: inclui seguro, inclui parcela..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          {initialData ? 'Salvar Alterações' : 'Adicionar Orçamento'}
        </Button>
      </form>
    </Form>
  );
}

