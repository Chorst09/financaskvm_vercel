
"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import type { FinancialGoalContributionType } from '@/lib/api-client';

const formSchema = z.object({
  date: z.string().min(1, { message: 'Data é obrigatória.' }),
  description: z.string().min(2, { message: 'Descrição deve ter pelo menos 2 caracteres.' }).max(100),
  amount: z.coerce.number().positive({ message: 'Valor deve ser um número positivo.' }),
  type: z.enum(['contribution', 'withdrawal'], { required_error: 'Tipo é obrigatório.' }),
});

interface ContributionFormProps {
  onSubmitSuccess?: () => void;
  goalId: string;
  onAddContribution: (data: {
    date: string;
    description: string;
    amount: number;
    type: FinancialGoalContributionType;
  }) => Promise<boolean> | boolean;
}

export function ContributionForm({
  onSubmitSuccess,
  goalId,
  onAddContribution,
}: ContributionFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: format(new Date(), 'dd/MM/yyyy', { locale: ptBR }),
      description: '',
      amount: 0,
      type: 'contribution',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (!goalId) {
        toast({ variant: "destructive", title: "Erro!", description: "Meta inválida." });
        return;
      }

      // Converter string DD/MM/AAAA para Date
      const date = parse(values.date, 'dd/MM/yyyy', new Date());

      // Validar se a data é válida
      if (isNaN(date.getTime())) {
        toast({ variant: "destructive", title: "Erro!", description: "Data inválida. Use o formato DD/MM/AAAA" });
        return;
      }

      const ok = await onAddContribution({
        date: date.toISOString(),
        description: values.description,
        amount: Math.abs(values.amount),
        type: values.type,
      });

      if (!ok) {
        toast({ variant: "destructive", title: "Erro!", description: "Não foi possível registrar a transferência." });
        return;
      }

      toast({ title: "Sucesso!", description: "Transferência registrada." });
      onSubmitSuccess?.();
    } catch (error) {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível registrar a transferência." });
      console.error("Failed to save contribution", error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Tipo</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-row space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl><RadioGroupItem value="contribution" /></FormControl>
                    <FormLabel className="font-normal">Entrada (Contribuição)</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl><RadioGroupItem value="withdrawal" /></FormControl>
                    <FormLabel className="font-normal">Saída (Retirada)</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Aporte mensal, Retirada emergência" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor (R$)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="100.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data (DD/MM/AAAA)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="23/01/2026" 
                  {...field}
                  maxLength={10}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + '/' + value.slice(2);
                    }
                    if (value.length >= 5) {
                      value = value.slice(0, 5) + '/' + value.slice(5, 9);
                    }
                    field.onChange(value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">Adicionar</Button>
      </form>
    </Form>
  );
}
