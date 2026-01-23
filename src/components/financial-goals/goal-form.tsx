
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
import { useToast } from '@/hooks/use-toast';
import type { FinancialGoal, FinancialGoalFormData } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Nome da meta deve ter pelo menos 2 caracteres.' }).max(50),
  targetAmount: z.coerce.number().positive({ message: 'O valor desejado deve ser maior que zero.' }),
  startDate: z.string().min(1, { message: 'Data inicial é obrigatória.' }),
  deadline: z.string().min(1, { message: 'Data final é obrigatória.' }),
});

interface GoalFormProps {
  onSubmitSuccess?: () => void;
  initialData?: FinancialGoal | null;
  onAddGoal: (data: FinancialGoalFormData) => void;
  onUpdateGoal: (data: FinancialGoal) => void;
}

export function GoalForm({
  onSubmitSuccess,
  initialData,
  onAddGoal,
  onUpdateGoal,
}: GoalFormProps) {
  const { toast } = useToast();
  
  // Calcular valores padrão
  const defaultValues = React.useMemo(() => {
    if (initialData) {
      // Validar se as datas existem e são válidas
      let startDateValue = format(new Date(), 'dd/MM/yyyy', { locale: ptBR });
      let deadlineValue = format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'dd/MM/yyyy', { locale: ptBR });
      
      if (initialData.startDate) {
        const parsedStartDate = new Date(initialData.startDate);
        if (!isNaN(parsedStartDate.getTime())) {
          startDateValue = format(parsedStartDate, 'dd/MM/yyyy', { locale: ptBR });
        }
      }
      
      if (initialData.deadline) {
        const parsedDeadline = new Date(initialData.deadline);
        if (!isNaN(parsedDeadline.getTime())) {
          deadlineValue = format(parsedDeadline, 'dd/MM/yyyy', { locale: ptBR });
        }
      }
      
      return {
        name: initialData.name,
        targetAmount: initialData.targetAmount,
        startDate: startDateValue,
        deadline: deadlineValue,
      };
    }
    return {
      name: '',
      targetAmount: 0,
      startDate: format(new Date(), 'dd/MM/yyyy', { locale: ptBR }),
      deadline: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'dd/MM/yyyy', { locale: ptBR }),
    };
  }, [initialData]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  // Resetar o formulário quando initialData mudar
  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // Converter strings DD/MM/AAAA para Date
      const startDate = parse(values.startDate, 'dd/MM/yyyy', new Date());
      const deadline = parse(values.deadline, 'dd/MM/yyyy', new Date());

      // Validar se as datas são válidas
      if (isNaN(startDate.getTime())) {
        toast({ variant: "destructive", title: "Erro!", description: "Data inicial inválida. Use o formato DD/MM/AAAA" });
        return;
      }

      if (isNaN(deadline.getTime())) {
        toast({ variant: "destructive", title: "Erro!", description: "Data final inválida. Use o formato DD/MM/AAAA" });
        return;
      }

      // Validar se a data final é posterior à data inicial
      if (deadline <= startDate) {
        toast({ variant: "destructive", title: "Erro!", description: "A data final deve ser posterior à data inicial." });
        return;
      }

      const goalData = {
        name: values.name,
        targetAmount: values.targetAmount,
        startDate: startDate.toISOString(),
        deadline: deadline.toISOString(),
      };

      if (initialData) {
        onUpdateGoal({ ...goalData, id: initialData.id });
        toast({ title: "Sucesso!", description: "Meta atualizada." });
      } else {
        onAddGoal(goalData);
        toast({ title: "Sucesso!", description: "Meta adicionada." });
      }
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível salvar a meta." });
      console.error("Failed to save goal", error);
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
              <FormLabel>Objetivo</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Reserva de emergência, Viagem" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="targetAmount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor Desejado (R$)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="8000.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="startDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data Inicial (DD/MM/AAAA)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="01/01/2026" 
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
         <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data Final (DD/MM/AAAA)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="31/12/2026" 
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
        <Button type="submit" className="w-full">
          {initialData ? 'Atualizar Meta' : 'Adicionar Meta'}
        </Button>
      </form>
    </Form>
  );
}
