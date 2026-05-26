// @ts-nocheck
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { FinancialGoalDB, FinancialGoalFormDataDB } from '@/hooks/useFinancialGoalsDB';
import type { FinancialGoalStatus } from '@/lib/api-client';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Nome da meta deve ter pelo menos 2 caracteres.' }).max(50),
  description: z.string().max(500).optional(),
  targetAmount: z.coerce.number().positive({ message: 'O valor desejado deve ser maior que zero.' }),
  initialAmount: z.coerce.number().min(0, { message: 'Valor inicial não pode ser negativo.' }).optional().default(0),
  startDate: z.string().min(1, { message: 'Data inicial é obrigatória.' }),
  deadline: z.string().min(1, { message: 'Data final é obrigatória.' }),
  category: z.string().max(50).optional(),
  priority: z.coerce.number().int().min(1).max(5).default(3),
  status: z.enum(['active', 'paused', 'achieved', 'cancelled']).default('active'),
});

interface GoalFormProps {
  onSubmitSuccess?: () => void;
  initialData?: FinancialGoalDB | null;
  onAddGoal: (data: FinancialGoalFormDataDB) => Promise<boolean> | boolean;
  onUpdateGoal: (
    id: string,
    data: Partial<Omit<FinancialGoalFormDataDB, 'currentAmount'>>
  ) => Promise<boolean> | boolean;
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
        description: initialData.description || '',
        targetAmount: initialData.targetAmount,
        initialAmount: initialData.currentAmount || 0,
        startDate: startDateValue,
        deadline: deadlineValue,
        category: initialData.category || '',
        priority: initialData.priority ?? 3,
        status: (initialData.status as FinancialGoalStatus) ?? 'active',
      };
    }
    return {
      name: '',
      description: '',
      targetAmount: 0,
      initialAmount: 0,
      startDate: format(new Date(), 'dd/MM/yyyy', { locale: ptBR }),
      deadline: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'dd/MM/yyyy', { locale: ptBR }),
      category: '',
      priority: 3,
      status: 'active',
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

  async function onSubmit(values: z.infer<typeof formSchema>) {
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
        description: values.description?.trim() ? values.description.trim() : undefined,
        targetAmount: values.targetAmount,
        startDate: startDate.toISOString(),
        deadline: deadline.toISOString(),
        category: values.category?.trim() ? values.category.trim() : undefined,
        priority: values.priority,
        status: values.status,
      };

      if (initialData) {
        const ok = await onUpdateGoal(initialData.id, goalData);
        if (!ok) {
          toast({ variant: "destructive", title: "Erro!", description: "Não foi possível atualizar a meta." });
          return;
        }
        toast({ title: "Sucesso!", description: "Meta atualizada." });
      } else {
        const ok = await onAddGoal({
          ...goalData,
          currentAmount: values.initialAmount ? Math.abs(values.initialAmount) : 0,
        });
        if (!ok) {
          toast({ variant: "destructive", title: "Erro!", description: "Não foi possível criar a meta." });
          return;
        }
        toast({ title: "Sucesso!", description: "Meta adicionada." });
      }
      onSubmitSuccess?.();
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição (opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Detalhes, motivação, observações..." {...field} />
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
        {!initialData && (
          <FormField
            control={form.control}
            name="initialAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor Já Guardado (R$)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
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
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoria (opcional)</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Saúde, Bens, Lazer" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prioridade</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a prioridade" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="1">1 (Muito alta)</SelectItem>
                  <SelectItem value="2">2 (Alta)</SelectItem>
                  <SelectItem value="3">3 (Média)</SelectItem>
                  <SelectItem value="4">4 (Baixa)</SelectItem>
                  <SelectItem value="5">5 (Muito baixa)</SelectItem>
                </SelectContent>
              </Select>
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
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">Ativa</SelectItem>
                  <SelectItem value="paused">Pausada</SelectItem>
                  <SelectItem value="achieved">Concluída</SelectItem>
                  <SelectItem value="cancelled">Cancelada</SelectItem>
                </SelectContent>
              </Select>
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
// @ts-nocheck
