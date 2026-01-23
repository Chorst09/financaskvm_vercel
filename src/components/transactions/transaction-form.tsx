
"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon, Landmark } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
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
import { useToast } from '@/hooks/use-toast';
import type { Transaction, TransactionFormData, CreditCard as CreditCardType, BankAccount } from '@/lib/types';
import { CARD_BRANDS } from './categories';
import { useAllCategories } from '@/hooks/useAllCategories';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useTravelEvents } from '@/hooks/useTravelEvents';
import { PlusCircle } from 'lucide-react';

const NO_CARD_SELECTED_VALUE = "NO_CARD_SELECTED";
const NO_BANK_ACCOUNT_SELECTED_VALUE = "NO_BANK_ACCOUNT_SELECTED";

const formSchema = z.object({
  description: z.string().min(2, { message: 'Descrição deve ter pelo menos 2 caracteres.' }).max(100, { message: 'Descrição não pode ter mais de 100 caracteres.' }),
  amount: z.coerce.number().positive({ message: 'Valor deve ser positivo.' }),
  type: z.enum(['income', 'expense'], { required_error: 'Tipo é obrigatório.' }),
  category: z.string().min(1, { message: 'Categoria é obrigatória.' }),
  date: z.date({ required_error: 'Data é obrigatória.' }),
  status: z.enum(['paid', 'pending'], { required_error: 'Status é obrigatório.' }),
  creditCardId: z.string().optional(),
  cardBrand: z.string().optional(),
  bankAccountId: z.string().optional(),
  travelId: z.string().optional(),
});


interface TransactionFormProps {
  onSubmitSuccess?: () => void;
  initialData?: Transaction | null;
  onAddTransaction: (data: TransactionFormData) => void;
  onUpdateTransaction: (data: Transaction) => void;
}

export function TransactionForm({ onSubmitSuccess, initialData, onAddTransaction, onUpdateTransaction }: TransactionFormProps) {
  const { toast } = useToast();
  const { cards: creditCards, getCreditCardById, loading: cardsLoading, error: cardsError } = useCreditCards();
  const { bankAccounts } = useBankAccounts();
  
  // Debug detalhado
  React.useEffect(() => {
    console.log('💳 [TRANSACTION-FORM] Estado dos cartões:');
    console.log('  - creditCards:', creditCards);
    console.log('  - tipo:', typeof creditCards);
    console.log('  - é array?:', Array.isArray(creditCards));
    console.log('  - length:', creditCards?.length);
    console.log('  - loading:', cardsLoading);
    console.log('  - error:', cardsError);
    
    if (creditCards && Array.isArray(creditCards)) {
      console.log('  - Cartões individuais:');
      creditCards.forEach((card, i) => {
        console.log(`    ${i + 1}. ${card.bankName || card.name} (${card.cardFlag || card.cardNumber})`);
      });
    }
  }, [creditCards, cardsLoading, cardsError]);
  
  // Debug temporário
  React.useEffect(() => {
    console.log('🏦 [DEBUG] bankAccounts:', bankAccounts);
    console.log('🏦 [DEBUG] bankAccounts length:', bankAccounts?.length);
    console.log('🏦 [DEBUG] bankAccounts type:', typeof bankAccounts);
    console.log('🏦 [DEBUG] is array:', Array.isArray(bankAccounts));
  }, [bankAccounts]);
  const { getCategoriesByType, getCategoryByName } = useAllCategories();
  const { travelEvents, addTravelEvent } = useTravelEvents();
  
  const [showNewTravelForm, setShowNewTravelForm] = React.useState(false);
  const [newTravelName, setNewTravelName] = React.useState('');
  const [newTravelDestination, setNewTravelDestination] = React.useState('');
  
  // Estado local para o cartão a ser pago (apenas para categoria "Cartão de Crédito")
  const [selectedCardToBePaid, setSelectedCardToBePaid] = React.useState<string>(NO_CARD_SELECTED_VALUE);
  
  const transactionValidationSchema = formSchema.refine(data => {
    // Não pode ter um bankAccountId e um creditCardId ao mesmo tempo para despesas,
    // EXCETO quando a categoria for "Cartão de Crédito" (onde ambos são necessários)
    if (data.type === 'expense' && 
        data.category !== 'Cartão de Crédito' && 
        data.bankAccountId && 
        data.bankAccountId !== NO_BANK_ACCOUNT_SELECTED_VALUE && 
        data.creditCardId && 
        data.creditCardId !== NO_CARD_SELECTED_VALUE) {
      return false;
    }
    return true;
  }, {
    message: 'Uma despesa não pode ser associada a um cartão de crédito e a uma conta bancária simultaneamente.',
    path: ['bankAccountId'], 
  });


  const form = useForm<z.infer<typeof transactionValidationSchema>>({
    resolver: zodResolver(transactionValidationSchema),
    defaultValues: initialData
      ? {
          ...initialData,
          date: new Date(initialData.date),
          amount: Math.abs(initialData.amount), 
          status: initialData.status || 'paid',
          creditCardId: initialData.creditCardId || NO_CARD_SELECTED_VALUE,
          cardBrand: initialData.cardBrand || '',
          bankAccountId: initialData.bankAccountId || NO_BANK_ACCOUNT_SELECTED_VALUE,
          travelId: initialData.travelId || '',
        }
      : {
          description: '',
          amount: 0,
          type: 'expense',
          category: '',
          date: new Date(),
          status: 'paid',
          creditCardId: NO_CARD_SELECTED_VALUE,
          cardBrand: '',
          bankAccountId: NO_BANK_ACCOUNT_SELECTED_VALUE,
          travelId: '',
        },
  });

  const transactionType = form.watch('type');
  const selectedCategoryName = form.watch('category');
  const selectedCreditCardId = form.watch('creditCardId');
  const selectedBankAccountId = form.watch('bankAccountId');

  const availableCategories = getCategoriesByType(transactionType);
  
  const selectedCategoryConfig = React.useMemo(() => {
    const config = getCategoryByName(selectedCategoryName);
    console.log('🔍 [useMemo] selectedCategoryConfig:', {
      categoryName: selectedCategoryName,
      config: config,
      isCreditCard: config?.isCreditCard
    });
    return config;
  }, [selectedCategoryName, getCategoryByName]);

  const showCardFields = selectedCategoryConfig?.isCreditCard && transactionType === 'expense';
  
  // Para categoria "Cartão de Crédito", SEMPRE mostrar o campo de conta bancária
  // porque precisamos saber de onde sai o dinheiro para pagar a fatura
  const showBankAccountField = transactionType === 'income' || !showCardFields || selectedCategoryName === 'Cartão de Crédito';
  
  console.log('🔍 [CALC] showCardFields:', {
    isCreditCard: selectedCategoryConfig?.isCreditCard,
    transactionType,
    result: showCardFields
  });
  
  console.log('🔍 [CALC] showBankAccountField:', {
    categoryName: selectedCategoryName,
    result: showBankAccountField
  });
  
  // Debug
  React.useEffect(() => {
    console.log('🔍 [RENDER] Estado dos campos:');
    console.log('  - Categoria:', selectedCategoryName);
    console.log('  - isCreditCard:', selectedCategoryConfig?.isCreditCard);
    console.log('  - showCardFields:', showCardFields);
    console.log('  - showBankAccountField:', showBankAccountField);
    console.log('  - selectedCreditCardId:', selectedCreditCardId);
    console.log('  - selectedBankAccountId:', selectedBankAccountId);
    console.log('  - creditCards disponíveis:', creditCards?.length || 0);
    console.log('  - bankAccounts disponíveis:', bankAccounts?.length || 0);
  }, [selectedCategoryName, selectedCategoryConfig, showCardFields, showBankAccountField, selectedCreditCardId, selectedBankAccountId, creditCards, bankAccounts]);

  React.useEffect(() => {
    // Ao selecionar "Saldo em Conta", forçar o tipo para "income"
    if (selectedCategoryName === 'Saldo em Conta') form.setValue('type', 'income');
  }, [selectedCategoryName, form]);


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
      description: `Criado automaticamente ao vincular transação`
    };
    
    const createdTravel = addTravelEvent(newTravel);
    form.setValue('travelId', createdTravel.id);
    
    setShowNewTravelForm(false);
    setNewTravelName('');
    setNewTravelDestination('');
    
    toast({
      title: "Viagem criada",
      description: `A viagem "${newTravelName}" foi criada e vinculada à transação.`
    });
  };

  React.useEffect(() => {
    form.setValue('category', ''); 
    form.setValue('creditCardId', NO_CARD_SELECTED_VALUE);
    form.setValue('cardBrand', '');
    form.setValue('bankAccountId', NO_BANK_ACCOUNT_SELECTED_VALUE);
  }, [transactionType, form]);

  React.useEffect(() => {
    // Para categoria "Cartão de Crédito", NÃO fazer nada
    if (selectedCategoryName === 'Cartão de Crédito') {
      console.log('✅ [useEffect showCardFields] Categoria é "Cartão de Crédito" - não resetar nenhum campo');
      return;
    }
    
    console.log('🔄 [useEffect showCardFields] Executando...');
    console.log('  - showCardFields:', showCardFields);
    console.log('  - selectedCategoryName:', selectedCategoryName);
    
    if (!showCardFields) {
      console.log('  ➡️ Resetando campos de cartão (showCardFields = false)');
      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE);
      form.setValue('cardBrand', '');
    } else {
       // Se virar despesa de cartão, deselecionar conta bancária
      console.log('  ➡️ Resetando conta bancária (categoria não é Cartão de Crédito)');
      form.setValue('bankAccountId', NO_BANK_ACCOUNT_SELECTED_VALUE);
    }
  }, [showCardFields, selectedCategoryName, form]);
  
  // Lógica para desabilitar campos dependendo da seleção
  React.useEffect(() => {
    // NÃO fazer nada se a categoria for "Cartão de Crédito"
    if (selectedCategoryName === 'Cartão de Crédito') {
      return;
    }
    
    if (selectedCategoryName === 'Saldo em Conta') {
      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE);
      form.setValue('cardBrand', '');
    }
  }, [selectedCategoryName, form]);

  React.useEffect(() => {
    // NÃO fazer nada se a categoria for "Cartão de Crédito"
    if (selectedCategoryName === 'Cartão de Crédito') {
      console.log('✅ [useEffect creditCard] Categoria é "Cartão de Crédito" - mantendo ambos os campos');
      return;
    }
    
    if (selectedCreditCardId && selectedCreditCardId !== NO_CARD_SELECTED_VALUE) {
      const card = getCreditCardById(selectedCreditCardId);
      if (card) {
        // Usar cardNumber (que contém a bandeira) do schema
        form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
      }
      // Só deseleciona conta se NÃO for categoria "Cartão de Crédito"
      console.log('🔍 [useEffect creditCard] Categoria:', selectedCategoryName, 'Cartão:', selectedCreditCardId);
      console.log('⚠️ [useEffect creditCard] Desmarcando conta bancária');
      form.setValue('bankAccountId', NO_BANK_ACCOUNT_SELECTED_VALUE); // Garante que conta seja desmarcada
    }
  }, [selectedCreditCardId, selectedCategoryName, getCreditCardById, form]);

  React.useEffect(() => {
    // NÃO fazer nada se a categoria for "Cartão de Crédito"
    if (selectedCategoryName === 'Cartão de Crédito') {
      console.log('✅ [useEffect bankAccount] Categoria é "Cartão de Crédito" - mantendo ambos os campos');
      return;
    }
    
    if (selectedBankAccountId && selectedBankAccountId !== NO_BANK_ACCOUNT_SELECTED_VALUE) {
      // Só deseleciona cartão se NÃO for categoria "Cartão de Crédito"
      console.log('🔍 [useEffect bankAccount] Categoria:', selectedCategoryName, 'Conta:', selectedBankAccountId);
      console.log('⚠️ [useEffect bankAccount] Desmarcando cartão de crédito');
      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE); // Garante que cartão seja desmarcado
      form.setValue('cardBrand', '');
    }
  }, [selectedBankAccountId, selectedCategoryName, form]);


  function onSubmit(values: z.infer<typeof transactionValidationSchema>) {
    const isCreditCardExpenseItem = values.type === 'expense' && getCategoryByName(values.category)?.isCreditCard;
    const isCreditCardPaymentCategory = values.category === 'Cartão de Crédito';

    const transactionData: TransactionFormData = {
      description: values.description,
      amount: values.type === 'expense' ? -Math.abs(values.amount) : Math.abs(values.amount),
      type: values.type,
      category: values.category,
      date: values.date.toISOString(),
      status: values.status,
      creditCardId: isCreditCardExpenseItem && values.creditCardId && values.creditCardId !== NO_CARD_SELECTED_VALUE 
                      ? values.creditCardId 
                      : undefined,
      cardBrand: isCreditCardExpenseItem && values.cardBrand ? values.cardBrand : undefined,
      // Para categoria "Cartão de Crédito", permitir bankAccountId mesmo sendo despesa de cartão
      bankAccountId: values.bankAccountId && values.bankAccountId !== NO_BANK_ACCOUNT_SELECTED_VALUE && (!isCreditCardExpenseItem || isCreditCardPaymentCategory)
                      ? values.bankAccountId
                      : undefined,
      travelId: values.travelId && values.travelId !== "none" ? values.travelId : undefined,
    };

    try {
      if (initialData) {
        onUpdateTransaction({ ...transactionData, id: initialData.id });
        toast({ title: "Sucesso!", description: "Transação atualizada." });
      } else {
        onAddTransaction(transactionData);
        toast({ title: "Sucesso!", description: "Transação adicionada." });
      }
      form.reset({
        description: '',
        amount: 0,
        type: 'expense',
        category: '',
        date: new Date(),
        status: 'paid',
        creditCardId: NO_CARD_SELECTED_VALUE,
        cardBrand: '',
        bankAccountId: NO_BANK_ACCOUNT_SELECTED_VALUE,
        travelId: '',
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível salvar a transação." });
      console.error("Failed to save transaction", error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Almoço, Salário" {...field} />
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
                <Input type="number" step="0.01" placeholder="Ex: 50.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                    <FormControl>
                      <RadioGroupItem value="expense" />
                    </FormControl>
                    <FormLabel className="font-normal">Despesa</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="income" />
                    </FormControl>
                    <FormLabel className="font-normal">Receita</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Status</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-row space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="paid" />
                    </FormControl>
                    <FormLabel className="font-normal">Pago</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="pending" />
                    </FormControl>
                    <FormLabel className="font-normal">Pendente</FormLabel>
                  </FormItem>
                </RadioGroup>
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
              <FormLabel>Categoria</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableCategories.map(cat => (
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
        
        {/* Campo ESPECIAL para categoria "Cartão de Crédito" - FORA do bloco showCardFields */}
        {selectedCategoryName === 'Cartão de Crédito' && (
          <>
            <FormField
              control={form.control}
              name="bankAccountId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Conta que Paga a Fatura (Obrigatório)</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      console.log('🔄 [SELECT BANK SPECIAL] Conta selecionada:', value);
                      field.onChange(value);
                    }} 
                    value={field.value || NO_BANK_ACCOUNT_SELECTED_VALUE}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a conta que paga" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NO_BANK_ACCOUNT_SELECTED_VALUE}>Nenhuma</SelectItem>
                      {bankAccounts && Array.isArray(bankAccounts) && bankAccounts.map((account: BankAccount) => {
                        const accountName = account.bankName || (account as any).name || 'Conta sem nome';
                        const accountType = account.accountType || 'corrente';
                        return (
                          <SelectItem key={account.id} value={account.id}>
                            {accountName} ({accountType})
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Campo NOVO e INDEPENDENTE para o cartão a ser pago */}
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">
                Cartão que Está Sendo Pago (Obrigatório)
              </label>
              <Select 
                value={selectedCardToBePaid}
                onValueChange={(value) => {
                  console.log('🔄 [SELECT CARD TO PAY] Cartão a ser pago selecionado:', value);
                  setSelectedCardToBePaid(value);
                  form.setValue('creditCardId', value);
                  if (value && value !== NO_CARD_SELECTED_VALUE) {
                    const card = getCreditCardById(value);
                    if (card) {
                      form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
                    }
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o cartão que está sendo pago" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CARD_SELECTED_VALUE}>Nenhum</SelectItem>
                  {creditCards && Array.isArray(creditCards) && creditCards.map((card: CreditCardType) => {
                    const cardName = card.name || card.bankName || 'Cartão sem nome';
                    const cardFlag = card.cardNumber || card.cardFlag || 'Bandeira desconhecida';
                    return (
                      <SelectItem key={card.id} value={card.id}>
                        {cardName} ({cardFlag})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </>
        )}
        
        {showCardFields && (
          <>
            {console.log('🎨 [RENDER] Renderizando campos de cartão, showCardFields:', showCardFields)}
            {console.log('🎨 [RENDER] creditCards:', creditCards)}
            {console.log('🎨 [RENDER] cardsLoading:', cardsLoading)}
            {console.log('🎨 [RENDER] cardsError:', cardsError)}
            
            {/* Para categoria "Cartão de Crédito", mostrar AMBOS os campos sempre */}
            {console.log('🔍 [RENDER CONDITION] selectedCategoryName:', selectedCategoryName, 'showBankAccountField:', showBankAccountField)}
            {selectedCategoryName === 'Cartão de Crédito' && (
              <FormField
                control={form.control}
                name="bankAccountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Conta que Paga a Fatura (Obrigatório)</FormLabel>
                    <Select 
                      onValueChange={(value) => {
                        console.log('🔄 [SELECT BANK] Conta selecionada:', value);
                        field.onChange(value);
                        // NÃO deselecionar cartão quando categoria é "Cartão de Crédito"
                      }} 
                      value={field.value || NO_BANK_ACCOUNT_SELECTED_VALUE}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a conta que paga" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NO_BANK_ACCOUNT_SELECTED_VALUE}>Nenhuma</SelectItem>
                        {bankAccounts && Array.isArray(bankAccounts) && bankAccounts.map((account: BankAccount) => {
                          const accountName = account.bankName || (account as any).name || 'Conta sem nome';
                          const accountType = account.accountType || 'corrente';
                          return (
                            <SelectItem key={account.id} value={account.id}>
                              {accountName} ({accountType})
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Campo NOVO e INDEPENDENTE para o cartão a ser pago */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Cartão que Está Sendo Pago (Obrigatório)
                </label>
                <Select 
                  value={selectedCardToBePaid}
                  onValueChange={(value) => {
                    console.log('🔄 [SELECT CARD TO PAY] Cartão a ser pago selecionado:', value);
                    setSelectedCardToBePaid(value);
                    // Sincronizar com o form
                    form.setValue('creditCardId', value);
                    if (value && value !== NO_CARD_SELECTED_VALUE) {
                      const card = getCreditCardById(value);
                      if (card) {
                        form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
                      }
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o cartão que está sendo pago" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_CARD_SELECTED_VALUE}>Nenhum</SelectItem>
                    {creditCards && Array.isArray(creditCards) && creditCards.map((card: CreditCardType) => {
                      const cardName = card.name || card.bankName || 'Cartão sem nome';
                      const cardFlag = card.cardNumber || card.cardFlag || 'Bandeira desconhecida';
                      return (
                        <SelectItem key={card.id} value={card.id}>
                          {cardName} ({cardFlag})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <FormField
              control={form.control}
              name="creditCardId"
              render={({ field }) => {
                console.log('🎨 [RENDER FormField] field:', {
                  value: field.value,
                  disabled: field.disabled,
                  name: field.name
                });
                
                const fieldState = form.getFieldState('creditCardId');
                console.log('🎨 [RENDER FormField] fieldState:', fieldState);
                
                return (
                  <FormItem className="opacity-100">
                    <FormLabel>
                      {selectedCategoryName === 'Cartão de Crédito' 
                        ? 'Cartão que Está Sendo Pago (Obrigatório)' 
                        : 'Cartão Associado (Opcional)'}
                    </FormLabel>
                    <Select 
                      onValueChange={(value) => {
                        console.log('🔄 [SELECT] Cartão selecionado:', value);
                        field.onChange(value);
                        if (value && value !== NO_CARD_SELECTED_VALUE) {
                          const card = getCreditCardById(value);
                          if (card) {
                            // Usar cardNumber (que contém a bandeira) do schema
                            form.setValue('cardBrand', card.cardNumber || card.cardFlag || '');
                          }
                          // Só deseleciona conta se NÃO for categoria "Cartão de Crédito"
                          if (selectedCategoryName !== 'Cartão de Crédito') {
                            form.setValue('bankAccountId', NO_BANK_ACCOUNT_SELECTED_VALUE); // Deseleciona conta
                          }
                        }
                      }} 
                      value={field.value || NO_CARD_SELECTED_VALUE}
                    >
                      <SelectTrigger 
                        disabled={false}
                        className="cursor-pointer opacity-100"
                        style={{ pointerEvents: 'auto', opacity: 1 }}
                        onClick={() => console.log('🖱️ [CLICK] SelectTrigger clicado!')}
                        onPointerDown={() => console.log('🖱️ [POINTER] SelectTrigger pointer down!')}
                      >
                          <SelectValue placeholder="Selecione um cartão ou insira a bandeira manualmente" />
                        </SelectTrigger>
                      </FormControl>
                        <SelectValue placeholder="Selecione um cartão ou insira a bandeira manualmente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NO_CARD_SELECTED_VALUE}>Nenhum / Entrada Manual de Bandeira</SelectItem>
                      {(() => {
                        console.log('💳 [RENDER] Renderizando dropdown, creditCards:', creditCards);
                        
                        if (!creditCards || !Array.isArray(creditCards) || creditCards.length === 0) {
                          console.log('❌ [RENDER] Sem cartões para renderizar');
                          return <SelectItem value="debug" disabled>Nenhum cartão encontrado</SelectItem>;
                        }
                        
                        return creditCards.map((card: CreditCardType) => {
                          console.log('💳 [RENDER] Renderizando cartão:', card);
                          
                          // Usar os campos corretos do schema: name e cardNumber
                          const cardName = card.name || card.bankName || 'Cartão sem nome';
                          const cardFlag = card.cardNumber || card.cardFlag || 'Bandeira desconhecida';
                          
                          return (
                            <SelectItem key={card.id} value={card.id}>
                              {cardName} ({cardFlag})
                            </SelectItem>
                          );
                        });
                      })()}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cardBrand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bandeira do Cartão</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value || ''}
                    disabled={selectedCreditCardId !== NO_CARD_SELECTED_VALUE && !!selectedCreditCardId} 
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a bandeira" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CARD_BRANDS.map(brand => (
                        <SelectItem key={brand.value} value={brand.value}>
                          {brand.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        {showBankAccountField && (
           <FormField
            control={form.control}
            name="bankAccountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Conta Bancária Associada (Opcional)</FormLabel>
                <Select 
                  onValueChange={(value) => {
                    field.onChange(value);
                    // Só deseleciona cartão se NÃO for categoria "Cartão de Crédito"
                    if (value && value !== NO_BANK_ACCOUNT_SELECTED_VALUE && selectedCategoryName !== 'Cartão de Crédito') {
                      form.setValue('creditCardId', NO_CARD_SELECTED_VALUE); // Deseleciona cartão
                      form.setValue('cardBrand', '');
                    }
                  }} 
                  value={field.value || NO_BANK_ACCOUNT_SELECTED_VALUE}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma conta bancária" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={NO_BANK_ACCOUNT_SELECTED_VALUE}>Nenhuma</SelectItem>
                    {(() => {
                      console.log('🏦 [RENDER] Renderizando dropdown, bankAccounts:', bankAccounts);
                      
                      if (!bankAccounts || !Array.isArray(bankAccounts) || bankAccounts.length === 0) {
                        console.log('❌ [RENDER] Sem contas para renderizar');
                        return <SelectItem value="debug" disabled>Nenhuma conta encontrada</SelectItem>;
                      }
                      
                      return bankAccounts.map((account: BankAccount) => {
                        console.log('🏦 [RENDER] Renderizando conta:', account);
                        
                        // Garantir compatibilidade com contas antigas e novas
                        const accountName = account.bankName || (account as any).name || 'Conta sem nome';
                        const accountType = account.accountType || 'corrente';
                        
                        return (
                          <SelectItem key={account.id} value={account.id}>
                            {accountName} ({accountType})
                          </SelectItem>
                        );
                      });
                    })()}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}


        <FormField
          control={form.control}
          name="date"
          render={({ field }) => {
            const [isTransactionDateCalendarOpen, setIsTransactionDateCalendarOpen] = React.useState(false);
            
            return (
              <FormItem className="flex flex-col">
                <FormLabel>Data</FormLabel>
                <Popover open={isTransactionDateCalendarOpen} onOpenChange={setIsTransactionDateCalendarOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP", { locale: ptBR })
                        ) : (
                          <span>Escolha uma data</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setIsTransactionDateCalendarOpen(false);
                      }}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            );
          }}
        />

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

        <Button type="submit" className="w-full">
          {initialData ? 'Atualizar Transação' : 'Adicionar Transação'}
        </Button>
      </form>
    </Form>
  );
}
