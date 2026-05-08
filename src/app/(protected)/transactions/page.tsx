'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useAllCategories } from '@/hooks/useAllCategories';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useCreditCards } from '@/hooks/useCreditCards';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, ChevronLeft, ChevronRight, Edit, Trash2, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

export default function Transactions() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { transactions, loading, error, addTransaction, editTransaction, removeTransaction } = useTransactions();
  const { allCategories, getCategoriesByType } = useAllCategories();
  const { accounts } = useBankAccounts();
  const { cards } = useCreditCards();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [currentDate, setCurrentDate] = useState(() => {
    // Iniciar em abril 2026 (mês mais recente do backup)
    // O useEffect vai ajustar quando os dados carregarem
    return new Date(2026, 3, 1); // abril 2026
  });

  // Quando transações carregarem, ir para o mês mais recente com dados
  useEffect(() => {
    if (transactions.length > 0) {
      const mostRecent = transactions.reduce((latest, t) => {
        const d = new Date(t.date);
        return d > latest ? d : latest;
      }, new Date(0));
      
      const now = new Date();
      // Se o mês mais recente for anterior ao mês atual, ir para ele
      if (mostRecent < new Date(now.getFullYear(), now.getMonth(), 1)) {
        setCurrentDate(new Date(mostRecent.getFullYear(), mostRecent.getMonth(), 1));
      }
    }
  }, [transactions]);
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    status: 'completed' as 'completed' | 'pending',
    date: new Date().toISOString().split('T')[0],
    categoryName: '',
    bankAccountId: '',
    creditCardId: '',
    travelId: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-2xl border border-border/60 bg-card/70 px-6 py-4 text-sm text-muted-foreground shadow-xl backdrop-blur-md">
          Carregando transações...
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Buscar o ID da categoria pelo nome
    const selectedCategory = allCategories.find(cat => cat.name === formData.categoryName);
    const categoryId = selectedCategory?.isCustom ? selectedCategory.id : undefined;
    const categoryName = selectedCategory?.isCustom ? undefined : selectedCategory?.name;
    
    let success = false;
    
    if (editingTransaction) {
      // Atualizar transação existente
      success = await editTransaction(
        editingTransaction.id,
        {
          description: formData.description,
          amount: parseFloat(formData.amount),
          type: formData.type,
          date: new Date(formData.date).toISOString(),
          categoryId,
          categoryName,
          bankAccountId: formData.bankAccountId || undefined,
          creditCardId: formData.creditCardId || undefined,
          status: formData.status
        }
      );
    } else {
      // Criar nova transação
      success = await addTransaction(
        formData.description,
        parseFloat(formData.amount),
        formData.type,
        new Date(formData.date).toISOString(),
        categoryId,
        categoryName,
        formData.bankAccountId || undefined,
        formData.creditCardId || undefined
      );
    }

    if (success) {
      setFormData({
        description: '',
        amount: '',
        type: 'expense',
        status: 'completed',
        date: new Date().toISOString().split('T')[0],
        categoryName: '',
        bankAccountId: '',
        creditCardId: '',
        travelId: '',
      });
      setEditingTransaction(null);
      setShowForm(false);
    }
  };

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction);
    setFormData({
      description: transaction.description,
      amount: transaction.amount.toString(),
      type: transaction.type,
      status: transaction.status,
      date: new Date(transaction.date).toISOString().split('T')[0],
      categoryName: transaction.category?.name || '',
      bankAccountId: transaction.bankAccountId || '',
      creditCardId: transaction.creditCardId || '',
      travelId: transaction.travelId || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (transactionId: string) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      await removeTransaction(transactionId);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTransaction(null);
    setFormData({
      description: '',
      amount: '',
      type: 'expense',
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      categoryName: '',
      bankAccountId: '',
      creditCardId: '',
      travelId: '',
    });
  };

  // Filtrar categorias por tipo
  const filteredCategories = getCategoriesByType(formData.type);

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const filteredTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.date);
    const isInMonth = transactionDate.getMonth() === currentDate.getMonth() &&
           transactionDate.getFullYear() === currentDate.getFullYear();
    
    if (transactionTypeFilter === 'all') return isInMonth;
    return isInMonth && t.type === transactionTypeFilter;
  });

  // Debug
  if (typeof window !== 'undefined') {
    console.log('📅 currentDate:', currentDate.toISOString(), 'mês:', currentDate.getMonth(), 'ano:', currentDate.getFullYear());
    console.log('💰 Total transações:', transactions.length, '| Filtradas:', filteredTransactions.length);
    if (transactions.length > 0) {
      const sample = transactions[0];
      const d = new Date(sample.date);
      console.log('📌 Primeira transação:', sample.date, '-> mês:', d.getMonth(), 'ano:', d.getFullYear());
    }
  }

  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const nextMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  const yearStart = new Date(currentDate.getFullYear(), 0, 1);

  const completedTransactions = transactions.filter((transaction) =>
    isCompletedLikeStatus(transaction.status)
  );

  const getSignedAmount = (transaction: { type: string; amount: number }) => {
    if (transaction.type === 'income') return Math.abs(transaction.amount);
    if (transaction.type === 'expense') return -Math.abs(transaction.amount);
    return transaction.amount;
  };

  const completedTransactionsInMonth = completedTransactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    return transactionDate >= monthStart && transactionDate < nextMonthStart;
  });

  const openingBalance = completedTransactions
    .filter((transaction) => {
      const transactionDate = new Date(transaction.date);
      return transactionDate >= yearStart && transactionDate < monthStart;
    })
    .reduce((sum, transaction) => sum + getSignedAmount(transaction), 0);

  // Totais do mês com base em todas as transações concluídas
  const totalIncome = completedTransactionsInMonth
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalExpenses = completedTransactionsInMonth
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyNet = totalIncome - totalExpenses;
  const balance = openingBalance + monthlyNet;
  const fieldClass = 'border-border/70 bg-background/70 text-foreground placeholder:text-muted-foreground focus-visible:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/25 dark:bg-slate-950/60';
  const selectClass = 'w-full rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-sm text-foreground shadow-sm transition focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-slate-950/60';

  return (
    <div className="w-full space-y-5 p-3 sm:space-y-6 sm:p-4 md:p-6 lg:p-8">
      <Card className="relative overflow-hidden border-cyan-200/70 bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 text-white shadow-2xl dark:border-cyan-500/20 dark:from-cyan-600 dark:via-blue-700 dark:to-indigo-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.3),transparent_40%)]" />
        <CardHeader className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <CardTitle className="text-2xl font-bold text-white sm:text-3xl">Suas Transações</CardTitle>
            </div>
            <CardDescription className="text-cyan-50/90">
              Controle completo das receitas e despesas do mês.
            </CardDescription>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="w-full gap-2 border border-white/40 bg-white/15 text-white shadow-lg backdrop-blur hover:bg-white/25 sm:w-auto"
            size="sm"
          >
            <Plus className="h-4 w-4" />
            <span>Adicionar Nova</span>
          </Button>
        </CardHeader>
      </Card>

      <Card className="border-primary/20 bg-gradient-to-r from-cyan-50/70 to-blue-100/70 dark:from-slate-900/70 dark:to-slate-800/70">
        <CardContent className="flex items-center justify-center gap-2 p-3 sm:gap-4 sm:p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePreviousMonth}
            className="rounded-xl text-primary hover:bg-primary/10 hover:text-primary"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="min-w-[210px] text-center text-base font-semibold text-foreground sm:text-lg">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextMonth}
            className="rounded-xl text-primary hover:bg-primary/10 hover:text-primary"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        <Card className="border-violet-400/35 bg-gradient-to-br from-violet-500/90 to-purple-600/90 text-white dark:from-violet-600 dark:to-purple-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white/90">Saldo Anterior</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={openingBalance >= 0 ? 'text-2xl font-bold sm:text-3xl' : 'text-2xl font-bold sm:text-3xl text-red-100'}>
              R$ {openingBalance.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-400/35 bg-gradient-to-br from-emerald-500/90 to-green-600/90 text-white dark:from-emerald-600 dark:to-green-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white/90">Total de Receitas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold sm:text-3xl">R$ {totalIncome.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="border-rose-400/35 bg-gradient-to-br from-rose-500/90 to-red-600/90 text-white dark:from-rose-600 dark:to-red-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white/90">Total de Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold sm:text-3xl">R$ {totalExpenses.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="border-sky-400/35 bg-gradient-to-br from-sky-500/90 to-indigo-600/90 text-white dark:from-sky-600 dark:to-indigo-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white/90">Saldo do Mês</CardTitle>
            <CardDescription className="text-xs text-white/80">
              Saldo anterior ({openingBalance.toFixed(2)}) + resultado do mês ({monthlyNet.toFixed(2)})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={balance >= 0 ? 'text-2xl font-bold sm:text-3xl' : 'text-2xl font-bold sm:text-3xl text-red-100'}>
              R$ {balance.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive">
          {error}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={handleCloseForm}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-border/70 bg-background/95 text-foreground backdrop-blur-2xl dark:border-slate-700/80 dark:bg-slate-950/95">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {editingTransaction ? 'Editar Transação' : 'Adicionar Nova Transação'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {editingTransaction ? 'Atualize os detalhes da transação.' : 'Preencha os detalhes da nova transação.'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Descrição</Label>
              <Input
                id="description"
                type="text"
                placeholder="Ex: Almoço, Salário"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={fieldClass}
                required
              />
            </div>

            {/* Valor */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-foreground">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className={fieldClass}
                required
              />
            </div>

            {/* Tipo */}
            <div className="space-y-2">
              <Label className="text-foreground">Tipo</Label>
              <RadioGroup
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense', categoryName: '' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" className="border-border/70 text-primary" />
                  <Label htmlFor="expense" className="cursor-pointer text-foreground">Despesa</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" className="border-border/70 text-primary" />
                  <Label htmlFor="income" className="cursor-pointer text-foreground">Receita</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label className="text-foreground">Status</Label>
              <RadioGroup
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as 'completed' | 'pending' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="completed" id="completed" className="border-border/70 text-primary" />
                  <Label htmlFor="completed" className="cursor-pointer text-foreground">Pago</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pending" id="pending" className="border-border/70 text-primary" />
                  <Label htmlFor="pending" className="cursor-pointer text-foreground">Pendente</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Categoria */}
            <div className="space-y-2">
              <Label htmlFor="category" className="text-foreground">Categoria</Label>
              <select
                id="category"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                className={selectClass}
              >
                <option value="">Selecione uma categoria</option>
                {filteredCategories.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Conta Bancária Associada */}
            <div className="space-y-2">
              <Label htmlFor="bankAccount" className="text-foreground">Conta Bancária Associada (Opcional)</Label>
              <select
                id="bankAccount"
                value={formData.bankAccountId}
                onChange={(e) => setFormData({ ...formData, bankAccountId: e.target.value, creditCardId: '' })}
                className={selectClass}
              >
                <option value="">Nenhuma</option>
                {accounts?.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.bankName}
                  </option>
                ))}
              </select>
            </div>

            {/* Cartão de Crédito Associado */}
            <div className="space-y-2">
              <Label htmlFor="creditCard" className="text-foreground">Cartão de Crédito Associado (Opcional)</Label>
              <select
                id="creditCard"
                value={formData.creditCardId}
                onChange={(e) => setFormData({ ...formData, creditCardId: e.target.value, bankAccountId: '' })}
                className={selectClass}
                disabled={!!formData.bankAccountId}
              >
                <option value="">Nenhuma</option>
                {cards?.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Viagem Associada */}
            <div className="space-y-2">
              <Label htmlFor="travel" className="text-foreground">Viagem Associada (Opcional)</Label>
              <select
                id="travel"
                value={formData.travelId}
                onChange={(e) => setFormData({ ...formData, travelId: e.target.value })}
                className={selectClass}
              >
                <option value="">Nenhuma viagem</option>
              </select>
              <Button
                type="button"
                variant="outline"
                className="mt-2 w-full border-border/70 bg-background/60 text-foreground hover:bg-accent/40"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Viagem/Lazer
              </Button>
            </div>

            {/* Data */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-foreground">Data</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={fieldClass}
                required
              />
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <Button 
                type="submit" 
                className="flex-1 py-6 text-lg font-semibold"
              >
                {editingTransaction ? 'Atualizar Transação' : 'Adicionar Transação'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Histórico de Transações */}
      <Card className="border-primary/20 bg-gradient-to-br from-white/90 to-cyan-50/70 dark:from-slate-900/80 dark:to-slate-800/80">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <CardTitle>Histórico de Transações</CardTitle>
              <CardDescription>
                Visualize e gerencie suas receitas e despesas do mês selecionado.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={transactionTypeFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('all')}
                className={transactionTypeFilter === 'all' ? '' : 'border-border/70 bg-background/70 text-foreground hover:bg-accent/40'}
              >
                Todos
              </Button>
              <Button
                variant={transactionTypeFilter === 'income' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('income')}
                className={transactionTypeFilter === 'income' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border-emerald-300/70 bg-background/70 text-emerald-700 hover:bg-emerald-100/70 dark:text-emerald-300 dark:hover:bg-emerald-500/10'}
              >
                Receitas
              </Button>
              <Button
                variant={transactionTypeFilter === 'expense' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('expense')}
                className={transactionTypeFilter === 'expense' ? 'bg-rose-600 text-white hover:bg-rose-700' : 'border-rose-300/70 bg-background/70 text-rose-700 hover:bg-rose-100/70 dark:text-rose-300 dark:hover:bg-rose-500/10'}
              >
                Despesas
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              Nenhuma transação registrada neste mês
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border/70 bg-background/50 dark:bg-slate-950/40">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/70 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-slate-900/70 dark:to-slate-800/70">
                    <th className="px-4 py-3 text-left font-medium text-foreground/90">Data</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground/90">Descrição</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground/90">Categoria</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground/90">Conta/Cartão</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground/90">Status</th>
                    <th className="px-4 py-3 text-right font-medium text-foreground/90">Valor</th>
                    <th className="px-4 py-3 text-center font-medium text-foreground/90">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-border/60 transition-colors hover:bg-cyan-50/60 dark:hover:bg-slate-800/45"
                    >
                      <td className="px-4 py-4 text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-4 py-4 font-medium text-foreground">
                        {transaction.description}
                      </td>
                      <td className="px-4 py-4">
                        {transaction.category ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-100 px-2 py-1 text-xs text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                            <span className="h-2 w-2 rounded-full bg-cyan-600 dark:bg-cyan-400"></span>
                            {transaction.category.name}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {transaction.bankAccount ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400"></span>
                            {transaction.bankAccount.name}
                          </span>
                        ) : transaction.creditCard ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-1 text-xs text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                            <span className="h-2 w-2 rounded-full bg-violet-600 dark:bg-violet-400"></span>
                            {transaction.creditCard.name}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          isCompletedLikeStatus(transaction.status)
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}>
                          {isCompletedLikeStatus(transaction.status) ? 'Pago' : 'Pendente'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={`font-bold ${
                          transaction.type === 'income' ? 'text-emerald-600 dark:text-emerald-300' : 'text-foreground'
                        }`}>
                          R$ {Math.abs(transaction.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-cyan-600 hover:bg-cyan-100 dark:text-cyan-300 dark:hover:bg-cyan-500/10"
                            onClick={() => handleEdit(transaction)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-rose-600 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-500/10"
                            onClick={() => handleDelete(transaction.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
