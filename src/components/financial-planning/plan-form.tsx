"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { FinancialPlanDB, FinancialPlanFormDataDB } from '@/hooks/useFinancialPlansDB';
import type { FinancialPlanStatus } from '@/lib/api-client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, { message: 'Use o formato YYYY-MM' });

const formSchema = z.object({
  name: z.string().min(2, { message: 'Nome deve ter pelo menos 2 caracteres.' }).max(120),
  startMonth: monthSchema,
  endMonth: z.union([monthSchema, z.literal('')]).optional(),
  monthlySavingsTarget: z.coerce.number().min(0, { message: 'Valor não pode ser negativo.' }).default(0),
  status: z.enum(['draft', 'active', 'archived']).default('active'),
});

interface PlanFormProps {
  onSubmitSuccess?: () => void;
  initialData?: FinancialPlanDB | null;
  onAddPlan: (data: FinancialPlanFormDataDB) => Promise<boolean> | boolean;
  onUpdatePlan: (id: string, data: Partial<FinancialPlanFormDataDB>) => Promise<boolean> | boolean;
}

export function PlanForm({ onSubmitSuccess, initialData, onAddPlan, onUpdatePlan }: PlanFormProps) {
  const { toast } = useToast();

  const defaultValues = React.useMemo(() => {
    if (initialData) {
      return {
        name: initialData.name,
        startMonth: initialData.startMonth,
        endMonth: initialData.endMonth || '',
        monthlySavingsTarget: initialData.monthlySavingsTarget || 0,
        status: (initialData.status as FinancialPlanStatus) || 'active',
      };
    }

    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    return {
      name: '',
      startMonth: month,
      endMonth: '',
      monthlySavingsTarget: 0,
      status: 'active' as const,
    };
  }, [initialData]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const data: FinancialPlanFormDataDB = {
        name: values.name.trim(),
        startMonth: values.startMonth,
        endMonth: values.endMonth?.trim() ? values.endMonth : null,
        monthlySavingsTarget: values.monthlySavingsTarget,
        status: values.status,
      };

      if (data.endMonth && data.endMonth < data.startMonth) {
        toast({ variant: 'destructive', title: 'Erro!', description: 'Mês final deve ser >= mês inicial.' });
        return;
      }

      if (initialData) {
        const ok = await onUpdatePlan(initialData.id, data);
        if (!ok) {
          toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível atualizar o plano.' });
          return;
        }
        toast({ title: 'Sucesso!', description: 'Plano atualizado.' });
      } else {
        const ok = await onAddPlan(data);
        if (!ok) {
          toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível criar o plano.' });
          return;
        }
        toast({ title: 'Sucesso!', description: 'Plano criado.' });
      }

      onSubmitSuccess?.();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível salvar o plano.' });
      console.error('Failed to save plan', error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Plano</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Plano 2026" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startMonth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mês Inicial</FormLabel>
                <FormControl>
                  <Input type="month" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endMonth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mês Final (opcional)</FormLabel>
                <FormControl>
                  <Input type="month" value={field.value ?? ''} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="monthlySavingsTarget"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meta de Poupança Mensal (R$)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="1000.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="archived">Arquivado</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          {initialData ? 'Salvar Alterações' : 'Criar Plano'}
        </Button>
      </form>
    </Form>
  );
}

