
"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon, TrendingUp, TrendingDown, CreditCard as CreditCardIconLucide } from 'lucide-react';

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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import type { ForecastItem, ForecastItemFormData, CreditCard as CreditCardType, BankAccount } from '@/lib/types';
import { forecastCalendarMonth } from '@/lib/forecast-analysis';
import { useAllCategories } from '@/hooks/useAllCategories';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useTravelEvents } from '@/hooks/useTravelEvents';
import { Separator } from '../ui/separator';
import { PlusCircle } from 'lucide-react';
import { useBankAccounts } from '@/hooks/useBankAccounts';

const NO_CARD_SELECTED_VALUE = "NO_CARD_SELECTED";
const CALENDAR_START_YEAR = new Date().getFullYear() - 10;
const CALENDAR_END_YEAR = new Date().getFullYear() + 10;
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, month) => ({
  value: String(month),
  label: format(new Date(2026, month, 1), "MMMM", { locale: ptBR }),
}));
const YEAR_OPTIONS = Array.from(
  { length: CALENDAR_END_YEAR - CALENDAR_START_YEAR + 1 },
  (_, index) => CALENDAR_START_YEAR + index
);

const forecastItemFormSchema = z.object({
  description: z.string().min(2, { message: 'Descrição deve ter pelo menos 2 caracteres.' }).max(100, { message: 'Descrição não pode ter mais de 100 caracteres.' }),
  amount: z.coerce.number().positive({ message: 'Valor deve ser positivo.' }),
  type: z.enum(['income', 'expense'], { required_error: 'Tipo é obrigatório.' }),
  category: z.string().min(1, { message: 'Categoria é obrigatória.' }),
  date: z.date({ required_error: 'Data (mês da previsão) é obrigatória.' }),
  dueDate: z.date().optional(),
  creditCardId: z.string().optional(),
  explicitBankName: z.string().max(50, { message: 'Nome do banco não pode ter mais de 50 caracteres.' }).optional(),
  bankAccountId: z.string().optional(),
  isFixed: z.boolean().optional(),
  // Installment fields
  isInstallment: z.boolean().default(false),
  currentInstallment: z.coerce.number().int().min(1, 'Deve ser no mínimo 1.').optional(),
  totalInstallments: z.coerce.number().int().min(2, 'Deve ser no mínimo 2.').optional(),
  // Recurring fields
  isRecurring: z.boolean().default(false),
  recurringMonths: z.coerce.number().int().min(1).max(60).optional(),
  // Travel field
  travelId: z.string().optional(),
});


interface ForecastItemFormProps {
  onSubmitSuccess?: () => void | Promise<void>;
  initialData?: ForecastItem | null;
  onAddForecastItem: (data: ForecastItemFormData) => void | Promise<void>;
  onUpdateForecastItem: (data: ForecastItem) => void | Promise<void>;
}

type ForecastKind = 'income' | 'general_expense' | 'card_expense';

export function ForecastForm({ 
  onSubmitSuccess, 
  initialData, 
  onAddForecastItem, 
  onUpdateForecastItem 
}: ForecastItemFormProps) {
  const { toast } = useToast();
  const { cards: creditCards = [] } = useCreditCards();
  const { accounts: bankAccounts = [], loading: bankAccountsLoading } = useBankAccounts();
  const { getCategoriesByType, getCategoryByName } = useAllCategories();
  const { travelEvents, addTravelEvent } = useTravelEvents();
  const isEditingInstallment = !!initialData?.installmentId;
  
  const [showNewTravelForm, setShowNewTravelForm] = React.useState(false);
  const [newTravelName, setNewTravelName] = React.useState('');
  const [newTravelDestination, setNewTravelDestination] = React.useState('');

  const handleCreateNewTravel = () => {
    if (!newTravelName.trim() || !newTravelDestination.trim()) return;
    
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
    
    const newTravel = {
      name: newTravelName.trim(),
      destination: newTravelDestination.trim(),
      startDate: today.toISOString().split('T')[0],
      endDate: nextMonth.toISOString().split('T')[0],
      totalBudget: 1000, // Valor padrão
      budgetByCategory: [],
      status: 'planned' as const,
      description: `Criado automaticamente ao vincular previsão`
    };
    
    const createdTravel = addTravelEvent(newTravel);
    form.setValue('travelId', createdTravel.id);
    
    setShowNewTravelForm(false);
    setNewTravelName('');
    setNewTravelDestination('');
    
    toast({
      title: "Viagem criada",
      description: `A viagem "${newTravelName}" foi criada e vinculada à previsão.`
    });
  };
  
  const forecastItemValidationSchema = forecastItemFormSchema.refine(data => {
    const categoryConfig = getCategoryByName(data.category);
    const isCreditCardExpense = data.type === 'expense' && categoryConfig?.isCreditCard;
    if (isCreditCardExpense && data.creditCardId && data.creditCardId !== NO_CARD_SELECTED_VALUE && data.explicitBankName) {
      return false; // Não pode ter ambos
    }
    return true;
  }, {
    message: 'Não é possível selecionar um cartão e também digitar um nome de banco. Escolha apenas um.',
    path: ['explicitBankName'], // ou path: ['creditCardId'] ou path global
  }).refine(data => {
      if (data.isInstallment) {
        return data.currentInstallment !== undefined && data.currentInstallment > 0 && data.totalInstallments !== undefined && data.totalInstallments > 0;
      }
      return true;
    }, {
      message: 'Para compras parceladas, os campos de parcela atual e total são obrigatórios.',
      path: ['isInstallment'], 
    }).refine(data => {
      if (data.isInstallment && data.currentInstallment && data.totalInstallments) {
        return data.currentInstallment <= data.totalInstallments;
      }
      return true;
    }, {
      message: 'A parcela atual não pode ser maior que o total de parcelas.',
      path: ['currentInstallment'],
    }).refine(data => {
      if (data.isRecurring) {
        return data.recurringMonths !== undefined && data.recurringMonths > 0;
      }
      return true;
    }, {
      message: 'Para previsões recorrentes, o número de meses é obrigatório.',
      path: ['isRecurring'],
    }).refine(data => {
      if (data.isInstallment && data.isRecurring) {
        return false;
      }
      return true;
    }, {
      message: 'Não é possível ter uma previsão parcelada e recorrente ao mesmo tempo.',
      path: ['isRecurring'],
    });

  const form = useForm<z.infer<typeof forecastItemValidationSchema>>({
    resolver: zodResolver(forecastItemValidationSchema),
    defaultValues: initialData
      ? {
          ...initialData,
          date: forecastCalendarMonth(initialData.date),
          dueDate: initialData.dueDate ? new Date(initialData.dueDate) : undefined,
          amount: Math.abs(initialData.amount), 
          creditCardId: initialData.creditCardId || NO_CARD_SELECTED_VALUE,
          explicitBankName: initialData.explicitBankName || '',
          bankAccountId: initialData.bankAccountId || 'none',
          isFixed: initialData.type === 'expense' ? (initialData.isFixed ?? false) : false,
          isInstallment: isEditingInstallment,
          currentInstallment: initialData.currentInstallment,
          totalInstallments: initialData.totalInstallments,
          isRecurring: false,
          recurringMonths: 12,
        }
      : {
          description: '',
          amount: 0,
          type: 'expense',
          category: '',
          date: startOfMonth(new Date()),
          dueDate: undefined,
          creditCardId: NO_CARD_SELECTED_VALUE,
          explicitBankName: '',
          bankAccountId: 'none',
          isFixed: false,
          isInstallment: false,
          currentInstallment: 1,
          totalInstallments: 2,
          isRecurring: false,
          recurringMonths: 12,
        },
  });

  const [forecastKind, setForecastKind] = React.useState<ForecastKind>(() => {
    if (initialData) {
      if (initialData.type === 'income') return 'income';
      if (getCategoryByName(initialData.category)?.isCreditCard) return 'card_expense';
      return 'general_expense';
    }
    return 'general_expense';
  });

  const forecastType = form.watch('type');
  const selectedCategoryName = form.watch('category');
  const watchCreditCardId = form.watch('creditCardId');
  const isInstallment = form.watch('isInstallment');
  const isRecurring = form.watch('isRecurring');
  React.useEffect(() => {
    if (forecastKind === 'income') {
      form.setValue('type', 'income');
      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE);
      form.setValue('explicitBankName', '');
      form.setValue('isFixed', false);
      form.setValue('isInstallment', false);
    } else if (forecastKind === 'general_expense') {
      form.setValue('type', 'expense');
      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE);
      form.setValue('explicitBankName', '');
      form.setValue('bankAccountId', 'none'); // Limpar conta bancária para despesas
      form.setValue('isInstallment', false);
      if (getCategoryByName(form.getValues('category'))?.isCreditCard) {
        form.setValue('category', '');
      }
    } else if (forecastKind === 'card_expense') {
      form.setValue('type', 'expense');
      form.setValue('bankAccountId', 'none'); // Limpar conta bancária para despesas
      const creditCardCategory = getCategoriesByType('expense').find(c => c.isCreditCard)?.name;
      if (creditCardCategory) {
        form.setValue('category', creditCardCategory);
      } else {
        // Se não encontrar categoria de cartão, usar "Cartão de Crédito" como fallback
        form.setValue('category', 'Cartão de Crédito');
      }
    }
  }, [forecastKind, form, getCategoriesByType, getCategoryByName]);

  React.useEffect(() => {
    if (isInstallment) {
      form.setValue('isRecurring', false);
    }
  }, [isInstallment, form]);

  React.useEffect(() => {
    if (isRecurring) {
      form.setValue('isInstallment', false);
    }
  }, [isRecurring, form]);

  const availableCategories = getCategoriesByType(forecastType);
  const selectedCategoryConfig = React.useMemo(() => getCategoryByName(selectedCategoryName), [selectedCategoryName, getCategoryByName]);
  const showCreditCardField = forecastKind === 'card_expense' || (forecastType === 'expense' && selectedCategoryConfig?.isCreditCard);
  const allowExplicitBankName = showCreditCardField && (watchCreditCardId === NO_CARD_SELECTED_VALUE || !watchCreditCardId);
  const showIsFixedField = forecastType === 'expense' && !isInstallment && !isRecurring && forecastKind !== 'card_expense';
  const showInstallmentFields = showCreditCardField;
  const showRecurringFields = !isInstallment;

  React.useEffect(() => {
    if (showCreditCardField && watchCreditCardId && watchCreditCardId !== NO_CARD_SELECTED_VALUE) {
      form.setValue('explicitBankName', ''); // Clear manual bank name if a card is selected
    }
  }, [watchCreditCardId, showCreditCardField, form]);

  async function onSubmit(values: z.infer<typeof forecastItemValidationSchema>) {
    console.log('📝 [FORM] Valores do formulário:', values);
    
    const categoryConfig = getCategoryByName(values.category);
    const isCreditCardExpense = values.type === 'expense' && categoryConfig?.isCreditCard;
    
    console.log('🔍 [FORM] categoryConfig:', categoryConfig);
    console.log('🔍 [FORM] isCreditCardExpense:', isCreditCardExpense);
    console.log('🔍 [FORM] forecastKind:', forecastKind);

    // Se forecastKind é 'card_expense', sempre tratar como despesa de cartão
    const isCardExpense = forecastKind === 'card_expense' || isCreditCardExpense;

    const forecastItemData = {
      description: values.description,
      amount: values.type === 'expense' ? -Math.abs(values.amount) : Math.abs(values.amount),
      type: values.type,
      category: values.category,
      date: startOfMonth(values.date).toISOString(),
      dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      creditCardId: isCardExpense && values.creditCardId && values.creditCardId !== NO_CARD_SELECTED_VALUE ? values.creditCardId : undefined,
      explicitBankName: isCardExpense && (values.creditCardId === NO_CARD_SELECTED_VALUE || !values.creditCardId) && values.explicitBankName ? values.explicitBankName.trim() : undefined,
      bankAccountId: values.type === 'income' && values.bankAccountId && values.bankAccountId !== 'none' ? values.bankAccountId : undefined,
      isFixed: values.type === 'expense' ? values.isFixed : false,
      isInstallment: values.isInstallment,
      currentInstallment: values.currentInstallment,
      totalInstallments: values.totalInstallments,
      isRecurring: values.isRecurring,
      recurringMonths: values.recurringMonths,
      travelId: values.travelId && values.travelId !== "none" ? values.travelId : undefined,
    } as ForecastItemFormData;
    
    console.log('📤 [FORM] Dados a enviar:', forecastItemData);
    
    try {
      if (initialData) {
        await onUpdateForecastItem({ ...forecastItemData, id: initialData.id, installmentId: initialData.installmentId });
        toast({ title: "Sucesso!", description: "Previsão atualizada." });
      } else {
        await onAddForecastItem(forecastItemData);
        toast({ title: "Sucesso!", description: "Previsão(ões) adicionada(s)." });
      }
      form.reset({
        description: '',
        amount: 0,
        type: 'expense',
        category: '',
        date: startOfMonth(new Date()),
        dueDate: undefined,
        creditCardId: NO_CARD_SELECTED_VALUE,
        explicitBankName: '',
        bankAccountId: 'none',
        isFixed: false,
        isInstallment: false,
        currentInstallment: 1,
        totalInstallments: 2,
        isRecurring: false,
        recurringMonths: 12,
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível salvar a previsão." });
      console.error("Failed to save forecast item", error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(
        (data) => {
          console.log('✅ [FORM] Validation passed, calling onSubmit');
          return onSubmit(data);
        },
        (errors) => {
          console.error('❌ [FORM] Validation errors:', JSON.stringify(errors, null, 2));
          console.error('❌ [FORM] Error fields:', Object.keys(errors));
        }
      )} className="space-y-6">
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => {
            const selectedDate = field.value ? new Date(field.value) : startOfMonth(new Date());
            const selectedMonth = String(selectedDate.getMonth());
            const selectedYear = String(selectedDate.getFullYear());

            const updateForecastMonth = (month: string, year: string) => {
              field.onChange(startOfMonth(new Date(Number(year), Number(month), 1)));
            };
            
            return (
              <FormItem className="flex flex-col">
                <FormLabel>
                  {isInstallment ? 'Mês da Primeira Parcela' : 'Mês da Previsão'}
                </FormLabel>
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    value={selectedMonth}
                    onValueChange={(month) => updateForecastMonth(month, selectedYear)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Mês" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MONTH_OPTIONS.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={selectedYear}
                    onValueChange={(year) => updateForecastMonth(selectedMonth, year)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Ano" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {YEAR_OPTIONS.map((year) => (
                        <SelectItem key={year} value={String(year)}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {isInstallment && (
                  <p className="text-sm text-muted-foreground">
                    Este mês define onde a primeira parcela será lançada.
                  </p>
                )}
                <FormMessage />
              </FormItem>
            );
          }}
        />
         <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => {
            const [isDueDateCalendarOpen, setIsDueDateCalendarOpen] = React.useState(false);
            const isInstallmentWatch = form.watch('isInstallment');
            
            return (
              <FormItem className="flex flex-col">
                <FormLabel>Data de Vencimento (Opcional)</FormLabel>
                <Popover 
                  open={isDueDateCalendarOpen} 
                  onOpenChange={setIsDueDateCalendarOpen}
                  modal={true}
                >
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        type="button"
                        variant={"outline"}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDueDateCalendarOpen(!isDueDateCalendarOpen);
                        }}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "dd/MM/yyyy", { locale: ptBR })
                        ) : (
                          <span>Escolha a data de vencimento</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent 
                    className="w-auto p-0 z-[9999]" 
                    align="start" 
                    sideOffset={5}
                    onOpenAutoFocus={(e) => e.preventDefault()}
                  >
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setIsDueDateCalendarOpen(false);
                      }}
                      captionLayout="dropdown-buttons"
                      fromYear={CALENDAR_START_YEAR}
                      toYear={CALENDAR_END_YEAR}
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription>
                  {isInstallmentWatch 
                    ? "Para compras parceladas, use esta data apenas para informar o dia de vencimento. O mês da primeira parcela é escolhido no campo acima."
                    : "Data específica de vencimento da fatura ou pagamento."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
         <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Provisão de bônus, Fatura cartão X" {...field} />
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
                <Input type="number" step="0.01" placeholder="1000.00" {...field} />
              </FormControl>
              <FormDescription>Se for parcelado, insira o valor de uma única parcela.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormItem className="space-y-3">
          <FormLabel>Tipo de Previsão</FormLabel>
          <FormControl>
            <RadioGroup
              onValueChange={(value) => setForecastKind(value as ForecastKind)}
              value={forecastKind}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              <FormItem className="flex items-center space-x-2 space-y-0">
                <FormControl>
                  <RadioGroupItem value="income" id="kind_income" />
                </FormControl>
                <FormLabel htmlFor="kind_income" className="font-normal flex items-center cursor-pointer">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" /> Receita
                </FormLabel>
              </FormItem>
              <FormItem className="flex items-center space-x-2 space-y-0">
                <FormControl>
                  <RadioGroupItem value="general_expense" id="kind_general_expense" />
                </FormControl>
                <FormLabel htmlFor="kind_general_expense" className="font-normal flex items-center cursor-pointer">
                  <TrendingDown className="mr-1 h-4 w-4 text-destructive" /> Despesa
                </FormLabel>
              </FormItem>
              <FormItem className="flex items-center space-x-2 space-y-0">
                <FormControl>
                  <RadioGroupItem value="card_expense" id="kind_card_expense" />
                </FormControl>
                <FormLabel htmlFor="kind_card_expense" className="font-normal flex items-center cursor-pointer">
                  <CreditCardIconLucide className="mr-1 h-4 w-4 text-blue-500" /> Compra Cartão
                </FormLabel>
              </FormItem>
            </RadioGroup>
          </FormControl>
        </FormItem>

        {forecastKind !== 'card_expense' && (
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Categoria</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria para a previsão" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {availableCategories
                      .filter(c => (forecastKind === 'general_expense' ? !c.isCreditCard : true))
                      .map(cat => (
                        <SelectItem key={cat.name} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {forecastKind === 'income' && (
          <FormField
            control={form.control}
            name="bankAccountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Conta que Receberá a Receita (Opcional)</FormLabel>
                <Select 
                  onValueChange={(value) => {
                    console.log('Bank account selected:', value);
                    field.onChange(value === 'none' ? '' : value);
                  }} 
                  value={field.value || 'none'}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma conta bancária" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Nenhuma conta específica</SelectItem>
                    {bankAccounts && bankAccounts.length > 0 ? (
                      bankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.bankName} - {
                            account.accountType === 'checking' ? 'Conta Corrente' : 
                            account.accountType === 'savings' ? 'Poupança' : 
                            account.accountType === 'investment' ? 'Investimento' : 
                            'Outra'
                          }
                          {account.accountNumber && ` (${account.accountNumber})`}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-accounts" disabled>
                        Nenhuma conta cadastrada
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Selecione a conta bancária que receberá esta receita.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
        {showCreditCardField && (
          <>
            <FormField
              control={form.control}
              name="creditCardId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cartão de Crédito Associado</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      if (value && value !== NO_CARD_SELECTED_VALUE) {
                        form.setValue('explicitBankName', ''); // Clear manual bank name
                      }
                    }} 
                    defaultValue={field.value} 
                    value={field.value || NO_CARD_SELECTED_VALUE}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um cartão (opcional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NO_CARD_SELECTED_VALUE}>Nenhum (previsão geral de cartão)</SelectItem>
                      {creditCards.map((card: CreditCardType) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.bankName} ({card.cardFlag}) - Vence dia {card.dueDateDay}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {allowExplicitBankName && (
              <FormField
                control={form.control}
                name="explicitBankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Banco (Opcional, se nenhum cartão selecionado)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Ex: Nubank, Inter" 
                        {...field} 
                        disabled={!allowExplicitBankName || (!!watchCreditCardId && watchCreditCardId !== NO_CARD_SELECTED_VALUE)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </>
        )}

        {showInstallmentFields && (
            <>
                <Separator />
                 <FormField
                    control={form.control}
                    name="isInstallment"
                    render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Compra Parcelada?</FormLabel>
                             <FormDescription>
                                Marque para criar previsões para cada parcela.
                            </FormDescription>
                        </div>
                        <FormControl>
                        <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isEditingInstallment}
                        />
                        </FormControl>
                    </FormItem>
                    )}
                />
                {isInstallment && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <FormField
                            control={form.control}
                            name="currentInstallment"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Parcela Atual</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="1" {...field} disabled={isEditingInstallment} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="totalInstallments"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Total de Parcelas</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="12" {...field} disabled={isEditingInstallment} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                )}
                <Separator />
            </>
        )}

        {showRecurringFields && (
            <>
                <Separator />
                 <FormField
                    control={form.control}
                    name="isRecurring"
                    render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Previsão Recorrente?</FormLabel>
                             <FormDescription>
                                Marque para criar previsões para vários meses consecutivos.
                            </FormDescription>
                        </div>
                        <FormControl>
                        <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                        />
                        </FormControl>
                    </FormItem>
                    )}
                />
                {isRecurring && (
                    <FormField
                        control={form.control}
                        name="recurringMonths"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Número de Meses</FormLabel>
                            <div className="space-y-3">
                                <Select 
                                    onValueChange={(value) => {
                                        if (value !== 'custom') {
                                            field.onChange(value);
                                        }
                                    }} 
                                    value={['12', '24'].includes(field.value?.toString() || '') ? field.value?.toString() : 'custom'}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Selecione a duração" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="12">12 meses</SelectItem>
                                        <SelectItem value="24">24 meses</SelectItem>
                                        <SelectItem value="custom">Personalizado</SelectItem>
                                    </SelectContent>
                                </Select>
                                
                                {/* Campo de input customizado */}
                                <div className="space-y-2">
                                    <label className="text-sm text-muted-foreground">Ou digite o número de meses desejado:</label>
                                    <Input
                                        type="number"
                                        min="1"
                                        max="60"
                                        placeholder="Digite o número de meses (1-60)"
                                        value={field.value || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value === '') {
                                                field.onChange(12);
                                            } else {
                                                const numValue = parseInt(value);
                                                if (!isNaN(numValue) && numValue >= 1 && numValue <= 60) {
                                                    field.onChange(numValue);
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                            <FormDescription>
                                A previsão será criada para os próximos {field.value} meses a partir do mês selecionado.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                )}
                <Separator />
            </>
        )}

        {showIsFixedField && (
          <FormField
            control={form.control}
            name="isFixed"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Despesa Fixa?</FormLabel>
                  <FormMessage />
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="travelId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Viagem Associada (Opcional)</FormLabel>
              <div className="space-y-3">
                <Select 
                  onValueChange={field.onChange} 
                  value={field.value || ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Nenhuma viagem" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Nenhuma</SelectItem>
                    {travelEvents.map((travel) => (
                      <SelectItem key={travel.id} value={travel.id}>
                        {travel.name} - {travel.destination}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewTravelForm(true)}
                    className="text-xs"
                  >
                    <PlusCircle className="h-3 w-3 mr-1" />
                    Nova Viagem/Lazer
                  </Button>
                </div>
                
                {showNewTravelForm && (
                  <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Nome da Viagem/Lazer</label>
                      <Input
                        placeholder="Ex: Férias em Florianópolis"
                        value={newTravelName}
                        onChange={(e) => setNewTravelName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Destino</label>
                      <Input
                        placeholder="Ex: Florianópolis, SC"
                        value={newTravelDestination}
                        onChange={(e) => setNewTravelDestination(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleCreateNewTravel}
                        disabled={!newTravelName.trim() || !newTravelDestination.trim()}
                      >
                        Criar e Vincular
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowNewTravelForm(false);
                          setNewTravelName('');
                          setNewTravelDestination('');
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {initialData ? 'Atualizar Previsão' : 'Adicionar Previsão'}
        </Button>
      </form>
    </Form>
  );
}
