"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon, PlusCircle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import type { Transaction, TransactionFormData, BankAccount } from '@/lib/types';
import type { CreditCard } from '@/lib/api-client';
import { CARD_BRANDS } from './categories';
import { useAllCategories } from '@/hooks/useAllCategories';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useTravelEvents } from '@/hooks/useTravelEvents';

// ─── Constants ───────────────────────────────────────────────────────────────
const NONE = '__none__';

// ─── Zod schema ──────────────────────────────────────────────────────────────
const formSchema = z.object({
  description: z.string().min(2, 'Descrição deve ter pelo menos 2 caracteres.').max(100),
  amount: z.coerce.number().positive('Valor deve ser positivo.'),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, 'Categoria é obrigatória.'),
  date: z.date({ required_error: 'Data é obrigatória.' }),
  status: z.enum(['paid', 'pending']),
  // credit card purchase
  creditCardId: z.string().optional(),
  cardBrand: z.string().optional(),
  // bank account (income, or credit card bill payment)
  bankAccountId: z.string().optional(),
  // travel link
  travelId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────
interface TransactionFormProps {
  onSubmitSuccess?: () => void;
  initialData?: Transaction | null;
  onAddTransaction: (data: TransactionFormData) => void;
  onUpdateTransaction: (data: Transaction) => void;
}

// ─── Component ───────────────────────────────────────────────────────────────
export function TransactionForm({
  onSubmitSuccess,
  initialData,
  onAddTransaction,
  onUpdateTransaction,
}: TransactionFormProps) {
  const { toast } = useToast();
  const { cards: creditCards, getCreditCardById } = useCreditCards();
  const { accounts: bankAccounts } = useBankAccounts();
  const { getCategoriesByType, getCategoryByName } = useAllCategories();
  const { travelEvents, addTravelEvent } = useTravelEvents();

  const [isDateOpen, setIsDateOpen] = React.useState(false);
  const [showNewTravelForm, setShowNewTravelForm] = React.useState(false);
  const [newTravelName, setNewTravelName] = React.useState('');
  const [newTravelDestination, setNewTravelDestination] = React.useState('');

  // ── Default values ─────────────────────────────────────────────────────────
  const defaultValues = React.useMemo<FormValues>(() => {
    if (initialData) {
      return {
        description: initialData.description,
        amount: Math.abs(initialData.amount),
        type: initialData.type,
        category: initialData.category ?? '',
        date: new Date(initialData.date),
        status: (initialData.status === 'completed' ? 'paid' : initialData.status) as 'paid' | 'pending',
        creditCardId: initialData.creditCardId ?? NONE,
        cardBrand: initialData.cardBrand ?? '',
        bankAccountId: initialData.bankAccountId ?? NONE,
        travelId: (initialData as any).travelId ?? NONE,
      };
    }
    return {
      description: '',
      amount: 0,
      type: 'expense',
      category: '',
      date: new Date(),
      status: 'paid',
      creditCardId: NONE,
      cardBrand: '',
      bankAccountId: NONE,
      travelId: NONE,
    };
  }, [initialData]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Watched values ─────────────────────────────────────────────────────────
  const transactionType = form.watch('type');
  const selectedCategory = form.watch('category');
  const selectedCreditCardId = form.watch('creditCardId');

  // ── Category config ────────────────────────────────────────────────────────
  const categoryConfig = getCategoryByName(selectedCategory);
  const isCreditCardPurchase = categoryConfig?.isCreditCard === true && selectedCategory !== 'Cartão de Crédito';
  const isCreditCardPayment = selectedCategory === 'Cartão de Crédito';
  const isIncome = transactionType === 'income';

  // ── Auto-fill card brand when card is selected ─────────────────────────────
  React.useEffect(() => {
    if (selectedCreditCardId && selectedCreditCardId !== NONE) {
      const card = getCreditCardById(selectedCreditCardId);
      if (card) {
        form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
      }
    }
  }, [selectedCreditCardId, getCreditCardById, form]);

  // ── Reset card/account fields when type or category changes ───────────────
  React.useEffect(() => {
    form.setValue('creditCardId', NONE);
    form.setValue('cardBrand', '');
    form.setValue('bankAccountId', NONE);
  }, [transactionType, selectedCategory, form]);

  // ── Force income for "Saldo em Conta" ─────────────────────────────────────
  React.useEffect(() => {
    if (selectedCategory === 'Saldo em Conta') {
      form.setValue('type', 'income');
    }
  }, [selectedCategory, form]);

  // ── Available categories ───────────────────────────────────────────────────
  const availableCategories = getCategoriesByType(transactionType);

  // ── New travel handler ─────────────────────────────────────────────────────
  const handleCreateNewTravel = () => {
    if (!newTravelName.trim() || !newTravelDestination.trim()) return;
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
    const created = addTravelEvent({
      name: newTravelName.trim(),
      destination: newTravelDestination.trim(),
      startDate: today.toISOString(),
      endDate: nextMonth.toISOString(),
      totalBudget: 0,
      budgetByCategory: [],
      status: 'planned',
      description: 'Criado automaticamente ao vincular transação',
    });
    form.setValue('travelId', created.id);
    setShowNewTravelForm(false);
    setNewTravelName('');
    setNewTravelDestination('');
    toast({ title: 'Viagem criada', description: `"${newTravelName}" foi criada e vinculada.` });
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  function onSubmit(values: FormValues) {
    const data: TransactionFormData = {
      description: values.description,
      amount: values.type === 'expense' ? -Math.abs(values.amount) : Math.abs(values.amount),
      type: values.type,
      category: values.category,
      date: values.date.toISOString(),
      status: values.status,
      // Credit card purchase: attach card only
      creditCardId: (isCreditCardPurchase || isCreditCardPayment) && values.creditCardId && values.creditCardId !== NONE
        ? values.creditCardId
        : undefined,
      cardBrand: (isCreditCardPurchase) && values.cardBrand ? values.cardBrand : undefined,
      // Bank account: income OR credit card bill payment
      bankAccountId: (isIncome || isCreditCardPayment) && values.bankAccountId && values.bankAccountId !== NONE
        ? values.bankAccountId
        : undefined,
      travelId: values.travelId && values.travelId !== NONE ? values.travelId : undefined,
    };

    try {
      if (initialData) {
        onUpdateTransaction({ ...data, id: initialData.id } as Transaction);
        toast({ title: 'Sucesso!', description: 'Transação atualizada.' });
      } else {
        onAddTransaction(data);
        toast({ title: 'Sucesso!', description: 'Transação adicionada.' });
      }
      form.reset(defaultValues);
      onSubmitSuccess?.();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível salvar a transação.' });
      console.error('Failed to save transaction', error);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

        {/* Descrição */}
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Descrição</FormLabel>
            <FormControl><Input placeholder="Ex: Almoço, Salário, Fatura Nubank..." {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {/* Valor */}
        <FormField control={form.control} name="amount" render={({ field }) => (
          <FormItem>
            <FormLabel>Valor (R$)</FormLabel>
            <FormControl><Input type="number" step="0.01" min="0.01" placeholder="0,00" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {/* Tipo */}
        <FormField control={form.control} name="type" render={({ field }) => (
          <FormItem>
            <FormLabel>Tipo</FormLabel>
            <FormControl>
              <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6">
                <FormItem className="flex items-center gap-2 space-y-0">
                  <FormControl><RadioGroupItem value="expense" /></FormControl>
                  <FormLabel className="font-normal cursor-pointer">Despesa</FormLabel>
                </FormItem>
                <FormItem className="flex items-center gap-2 space-y-0">
                  <FormControl><RadioGroupItem value="income" /></FormControl>
                  <FormLabel className="font-normal cursor-pointer">Receita</FormLabel>
                </FormItem>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {/* Status */}
        <FormField control={form.control} name="status" render={({ field }) => (
          <FormItem>
            <FormLabel>Status</FormLabel>
            <FormControl>
              <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6">
                <FormItem className="flex items-center gap-2 space-y-0">
                  <FormControl><RadioGroupItem value="paid" /></FormControl>
                  <FormLabel className="font-normal cursor-pointer">Pago / Concluído</FormLabel>
                </FormItem>
                <FormItem className="flex items-center gap-2 space-y-0">
                  <FormControl><RadioGroupItem value="pending" /></FormControl>
                  <FormLabel className="font-normal cursor-pointer">Pendente</FormLabel>
                </FormItem>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {/* Categoria */}
        <FormField control={form.control} name="category" render={({ field }) => (
          <FormItem>
            <FormLabel>Categoria</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger><SelectValue placeholder="Selecione uma categoria" /></SelectTrigger>
              </FormControl>
              <SelectContent>
                {availableCategories.map(cat => (
                  <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />

        {/* ── COMPRA NO CARTÃO: seleciona qual cartão foi usado ─────────────── */}
        {isCreditCardPurchase && (
          <>
            <FormField control={form.control} name="creditCardId" render={({ field }) => (
              <FormItem>
                <FormLabel>Cartão Utilizado</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? NONE}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Selecione o cartão" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={NONE}>Nenhum</SelectItem>
                    {(creditCards ?? []).map((card: CreditCard) => (
                      <SelectItem key={card.id} value={card.id}>
                        {card.name || card.bankName} — {card.cardNumber || card.cardFlag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Qual cartão foi usado nesta compra</FormDescription>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="cardBrand" render={({ field }) => (
              <FormItem>
                <FormLabel>Bandeira</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? ''}
                  disabled={selectedCreditCardId !== NONE && !!selectedCreditCardId}
                >
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Selecione a bandeira" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CARD_BRANDS.map(b => (
                      <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Preenchida automaticamente ao selecionar o cartão</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
          </>
        )}

        {/* ── PAGAMENTO DE FATURA: seleciona conta + cartão sendo pago ─────── */}
        {isCreditCardPayment && (
          <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4 space-y-4">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
              💳 Pagamento de fatura — selecione a conta bancária de onde sai o dinheiro e qual cartão está sendo pago.
            </p>

            <FormField control={form.control} name="bankAccountId" render={({ field }) => (
              <FormItem>
                <FormLabel>Conta que Paga a Fatura</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? NONE}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Selecione a conta" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={NONE}>Nenhuma</SelectItem>
                    {(bankAccounts ?? []).map((acc: BankAccount) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.bankName || acc.name} — {acc.accountType ?? 'corrente'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="creditCardId" render={({ field }) => (
              <FormItem>
                <FormLabel>Cartão Sendo Pago</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? NONE}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Selecione o cartão" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={NONE}>Nenhum</SelectItem>
                    {(creditCards ?? []).map((card: CreditCard) => (
                      <SelectItem key={card.id} value={card.id}>
                        {card.name || card.bankName} — {card.cardNumber || card.cardFlag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          </div>
        )}

        {/* ── RECEITA: seleciona conta bancária de destino ──────────────────── */}
        {isIncome && (
          <FormField control={form.control} name="bankAccountId" render={({ field }) => (
            <FormItem>
              <FormLabel>Conta Bancária (opcional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value ?? NONE}>
                <FormControl>
                  <SelectTrigger><SelectValue placeholder="Selecione a conta" /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NONE}>Nenhuma</SelectItem>
                  {(bankAccounts ?? []).map((acc: BankAccount) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.bankName || acc.name} — {acc.accountType ?? 'corrente'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Conta que receberá este valor</FormDescription>
              <FormMessage />
            </FormItem>
          )} />
        )}

        {/* Data */}
        <FormField control={form.control} name="date" render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Data</FormLabel>
            <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button variant="outline" className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                    {field.value ? format(field.value, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={date => { field.onChange(date); setIsDateOpen(false); }}
                  disabled={date => date > new Date() || date < new Date('1900-01-01')}
                  initialFocus
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )} />

        {/* Viagem Associada */}
        <FormField control={form.control} name="travelId" render={({ field }) => (
          <FormItem>
            <FormLabel>Viagem / Lazer (opcional)</FormLabel>
            <Select onValueChange={field.onChange} value={field.value ?? NONE}>
              <FormControl>
                <SelectTrigger><SelectValue placeholder="Nenhuma viagem" /></SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value={NONE}>Nenhuma</SelectItem>
                {travelEvents.map(t => (
                  <SelectItem key={t.id} value={t.id}>{t.name} — {t.destination}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="mt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowNewTravelForm(v => !v)}>
                <PlusCircle className="h-3 w-3 mr-1" /> Nova Viagem/Lazer
              </Button>
            </div>

            {showNewTravelForm && (
              <div className="mt-3 space-y-3 p-3 border rounded-lg bg-muted/50">
                <Input placeholder="Nome da viagem (ex: Férias em Floripa)" value={newTravelName} onChange={e => setNewTravelName(e.target.value)} />
                <Input placeholder="Destino (ex: Florianópolis, SC)" value={newTravelDestination} onChange={e => setNewTravelDestination(e.target.value)} />
                <div className="flex gap-2">
                  <Button type="button" size="sm" onClick={handleCreateNewTravel} disabled={!newTravelName.trim() || !newTravelDestination.trim()}>
                    Criar e Vincular
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => { setShowNewTravelForm(false); setNewTravelName(''); setNewTravelDestination(''); }}>
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
            <FormMessage />
          </FormItem>
        )} />

        <Button type="submit" className="w-full">
          {initialData ? 'Atualizar Transação' : 'Adicionar Transação'}
        </Button>
      </form>
    </Form>
  );
}
