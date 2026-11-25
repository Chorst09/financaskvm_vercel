'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useAllCategories } from '@/hooks/useAllCategories';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useCreditCards } from '@/hooks/useCreditCards';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Sparkles,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowUp,
  CreditCard as CardIcon,
  Landmark,
  ShoppingCart,
  Fuel,
  Home,
  Utensils,
  Car,
  Plane,
  HeartPulse,
  GraduationCap,
  Briefcase,
  Zap,
  Tag,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getTransactionSortTime, isCompletedLikeStatus, isTransactionInMonth } from '@/lib/transaction-helpers';
import { calculateTransactionMonthSummary } from '@/lib/transaction-month-summary';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { AccountingWaterfall2DChart, MonthlyPulse2DChart } from '@/components/analytics/financial-2d-charts';
import { dailyCashFlow } from '@/lib/financial-analysis';
import { cn } from '@/lib/utils';

function getCategorySquircle(categoryName?: string, type?: string) {
  const name = (categoryName || '').toLowerCase();
  if (name.includes('salário') || name.includes('salario') || name.includes('renda') || type === 'income') {
    return {
      icon: ArrowDownLeft,
      bg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
    };
  }
  if (name.includes('mercado') || name.includes('supermercado') || name.includes('compras')) {
    return {
      icon: ShoppingCart,
      bg: 'bg-rose-500/20 border-rose-500/40 text-rose-400',
    };
  }
  if (name.includes('combustível') || name.includes('gasolina') || name.includes('posto') || name.includes('veículo') || name.includes('carro')) {
    return {
      icon: Fuel,
      bg: 'bg-amber-500/20 border-amber-500/40 text-amber-400',
    };
  }
  if (name.includes('moradia') || name.includes('aluguel') || name.includes('casa') || name.includes('condomínio')) {
    return {
      icon: Home,
      bg: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400',
    };
  }
  if (name.includes('alimentação') || name.includes('restaurante') || name.includes('ifood') || name.includes('lanche')) {
    return {
      icon: Utensils,
      bg: 'bg-orange-500/20 border-orange-500/40 text-orange-400',
    };
  }
  if (name.includes('viagem') || name.includes('lazer') || name.includes('férias') || name.includes('hotel')) {
    return {
      icon: Plane,
      bg: 'bg-sky-500/20 border-sky-500/40 text-sky-400',
    };
  }
  if (name.includes('saúde') || name.includes('farmácia') || name.includes('médico')) {
    return {
      icon: HeartPulse,
      bg: 'bg-pink-500/20 border-pink-500/40 text-pink-400',
    };
  }
  if (name.includes('educação') || name.includes('curso') || name.includes('escola')) {
    return {
      icon: GraduationCap,
      bg: 'bg-blue-500/20 border-blue-500/40 text-blue-400',
    };
  }
  // Default
  return {
    icon: Tag,
    bg: 'bg-purple-500/20 border-purple-500/40 text-purple-400',
  };
}

export default function Transactions() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { transactions, loading, error, addTransaction, editTransaction, removeTransaction } = useTransactions();
  const { allCategories, getCategoriesByType } = useAllCategories();
  const { accounts } = useBankAccounts();
  const { cards } = useCreditCards();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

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

  const [transactionTypeFilter, setTransactionTypeFilter] = useState<'all' | 'income' | 'expense'>('all');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.description || !formData.amount || !formData.categoryName) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const payload = {
      description: formData.description,
      amount: parseFloat(formData.amount),
      type: formData.type,
      status: formData.status,
      date: new Date(formData.date + 'T12:00:00').toISOString(),
      categoryName: formData.categoryName,
      bankAccountId: formData.bankAccountId || undefined,
      creditCardId: formData.creditCardId || undefined,
      travelId: formData.travelId || undefined,
    };

    let success = false;
    if (editingTransaction) {
      success = await editTransaction(editingTransaction.id, payload);
    } else {
      success = await addTransaction(
        payload.description,
        payload.amount,
        payload.type,
        payload.date,
        undefined,
        payload.categoryName,
        payload.bankAccountId,
        payload.creditCardId,
        payload.status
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

  const filteredTransactions = transactions
    .filter(t => {
      const isInMonth = isTransactionInMonth(t.date, currentDate);
      if (transactionTypeFilter === 'all') return isInMonth;
      return isInMonth && t.type === transactionTypeFilter;
    })
    .sort((a, b) => getTransactionSortTime(b.date) - getTransactionSortTime(a.date));

  const { openingBalance, totalIncome, totalExpenses, monthlyNet, balance } =
    calculateTransactionMonthSummary(transactions, currentDate);

  const monthCompletedTransactions = transactions.filter(
    t => isTransactionInMonth(t.date, currentDate) && isCompletedLikeStatus(t.status)
  );
  const incomeCount = monthCompletedTransactions.filter(t => t.type === 'income').length;
  const expenseCount = monthCompletedTransactions.filter(t => t.type === 'expense').length;

  const now = new Date();
  const isCurrentMonth =
    currentDate.getMonth() === now.getMonth() &&
    currentDate.getFullYear() === now.getFullYear();

  const fieldClass = 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-500 rounded-xl focus-visible:border-emerald-500/50';
  const selectClass = 'w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white shadow-sm focus:border-emerald-500/50 focus:outline-none';

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-teal-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-cyan-600/10 blur-[140px]" />

      {/* Header no Padrão V2 Neon Glass */}
      <ZenV2ModuleHeader
        title="Gestão de Transações"
        subtitle="Controle completo e inteligente das receitas, despesas e transferências com visual glassmorphism."
        icon={Wallet}
        iconColor="emerald"
        badge="Lançamentos"
      >
        {/* Seletor de Mês */}
        <div className="flex items-center gap-1.5 bg-slate-950/60 backdrop-blur-md rounded-2xl p-1 border border-white/10 shadow-inner">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePreviousMonth}
            className="h-8 w-8 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white"
            title="Mês anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="w-36 text-center font-bold text-xs capitalize px-1 text-white">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextMonth}
            className="h-8 w-8 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white"
            title="Próximo mês"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          {!isCurrentMonth && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
              className="h-7 rounded-xl border-emerald-500/30 bg-emerald-500/10 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20"
            >
              Mês atual
            </Button>
          )}
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Nova Transação</span>
        </button>
      </ZenV2ModuleHeader>

      {/* 4 Cards Neon Glass Exatos do Padrão Oficial - Fluxo Contábil: Saldo Anterior -> Receitas -> Despesas -> Saldo Final */}
      <ZenV2KpiCards
        cards={[
          {
            title: 'Saldo Anterior',
            value: openingBalance,
            delta:
              openingBalance > 0
                ? '+ Saldo positivo'
                : openingBalance < 0
                ? '- Saldo devedor'
                : 'Saldo zerado',
            isPositiveDelta: openingBalance >= 0,
            foot: `Posição inicial de ${monthNames[currentDate.getMonth()]}`,
            icon: Landmark,
            variant: openingBalance > 0 ? 'cyan' : openingBalance < 0 ? 'rose' : 'cyan',
          },
          {
            title: 'Receitas do Mês',
            value: totalIncome,
            delta: `${incomeCount} entrada${incomeCount === 1 ? '' : 's'}`,
            isPositiveDelta: true,
            foot: 'Total creditado no período',
            icon: ArrowDownToLine,
            variant: 'emerald',
          },
          {
            title: 'Despesas do Mês',
            value: totalExpenses,
            delta: `${expenseCount} saída${expenseCount === 1 ? '' : 's'}`,
            isPositiveDelta: false,
            foot: 'Total debitado no período',
            icon: ArrowUp,
            variant: 'rose',
          },
          {
            title: 'Saldo Final',
            value: balance,
            delta:
              monthlyNet > 0
                ? `+ R$ ${monthlyNet.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Superávit)`
                : monthlyNet < 0
                ? `- R$ ${Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Déficit)`
                : 'R$ 0,00 (Neutro)',
            isPositiveDelta: balance >= 0,
            foot: 'Saldo Anterior + Receitas − Despesas',
            icon: Wallet,
            variant: balance >= 0 ? 'emerald' : 'rose',
          },
        ]}
      />

      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive backdrop-blur-md">
          {error}
        </div>
      )}

      {/* Gráficos 2D de Apoio Contábil e Pulso Diário */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <AccountingWaterfall2DChart
          openingBalance={openingBalance}
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          balance={balance}
        />
        <MonthlyPulse2DChart
          data={dailyCashFlow(
            transactions,
            `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
          )}
        />
      </div>

      {/* Modal Dialog Form */}
      <Dialog open={showForm} onOpenChange={handleCloseForm}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold font-headline text-white">
              {editingTransaction ? 'Editar Transação' : 'Adicionar Nova Transação'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              {editingTransaction ? 'Atualize os detalhes da transação.' : 'Preencha os detalhes da nova transação.'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-5 mt-3">
            {/* Descrição */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-slate-300 text-xs font-semibold">Descrição *</Label>
              <Input
                id="description"
                type="text"
                placeholder="Ex: Salário, Almoço, Supermercado..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={fieldClass}
                required
              />
            </div>

            {/* Valor */}
            <div className="space-y-1.5">
              <Label htmlFor="amount" className="text-slate-300 text-xs font-semibold">Valor (R$) *</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className={fieldClass}
                required
              />
            </div>

            {/* Tipo */}
            <div className="space-y-1.5">
              <Label className="text-slate-300 text-xs font-semibold">Tipo</Label>
              <RadioGroup
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense', categoryName: '' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" className="border-white/20 text-rose-500" />
                  <Label htmlFor="expense" className="cursor-pointer text-slate-300 text-xs font-medium">Despesa</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" className="border-white/20 text-emerald-500" />
                  <Label htmlFor="income" className="cursor-pointer text-slate-300 text-xs font-medium">Receita</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <Label className="text-slate-300 text-xs font-semibold">Status</Label>
              <RadioGroup
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as 'completed' | 'pending' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="completed" id="completed" className="border-white/20 text-emerald-500" />
                  <Label htmlFor="completed" className="cursor-pointer text-slate-300 text-xs font-medium">Pago / Liquidado</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pending" id="pending" className="border-white/20 text-amber-500" />
                  <Label htmlFor="pending" className="cursor-pointer text-slate-300 text-xs font-medium">Pendente</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Categoria */}
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-slate-300 text-xs font-semibold">Categoria *</Label>
              <select
                id="category"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                className={selectClass}
                required
              >
                <option value="">Selecione uma categoria</option>
                {filteredCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Conta Bancária */}
            <div className="space-y-1.5">
              <Label htmlFor="bankAccount" className="text-slate-300 text-xs font-semibold">Conta Bancária (Opcional)</Label>
              <select
                id="bankAccount"
                value={formData.bankAccountId}
                onChange={(e) => setFormData({ ...formData, bankAccountId: e.target.value })}
                className={selectClass}
              >
                <option value="">Nenhuma conta</option>
                {accounts?.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.bankName}
                  </option>
                ))}
              </select>
            </div>

            {/* Cartão de Crédito */}
            <div className="space-y-1.5">
              <Label htmlFor="creditCard" className="text-slate-300 text-xs font-semibold">Cartão de Crédito (Opcional)</Label>
              <select
                id="creditCard"
                value={formData.creditCardId}
                onChange={(e) => setFormData({ ...formData, creditCardId: e.target.value })}
                className={selectClass}
              >
                <option value="">Nenhum cartão</option>
                {cards?.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.bankName} ({card.cardFlag})
                  </option>
                ))}
              </select>
            </div>

            {/* Data */}
            <div className="space-y-1.5">
              <Label htmlFor="date" className="text-slate-300 text-xs font-semibold">Data *</Label>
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
                className="flex-1 py-3 text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 rounded-2xl shadow-lg"
              >
                {editingTransaction ? 'Atualizar Transação' : 'Adicionar Transação'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Histórico de Transações em Container Glassmorphic */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 lg:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              Lançamentos do Mês
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Extrato detalhado de receitas e despesas com categorização inteligente.
            </p>
          </div>

          {/* Filtros em Neon Pills */}
          <div className="flex items-center gap-1.5 bg-slate-950/70 p-1 rounded-2xl border border-white/10">
            <button
              onClick={() => setTransactionTypeFilter('all')}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                transactionTypeFilter === 'all'
                  ? "bg-white/20 text-white border border-white/20 shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              Todos ({transactions.filter(t => new Date(t.date).getMonth() === currentDate.getMonth() && new Date(t.date).getFullYear() === currentDate.getFullYear()).length})
            </button>
            <button
              onClick={() => setTransactionTypeFilter('income')}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                transactionTypeFilter === 'income'
                  ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                  : "text-slate-400 hover:text-emerald-300"
              )}
            >
              Receitas
            </button>
            <button
              onClick={() => setTransactionTypeFilter('expense')}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                transactionTypeFilter === 'expense'
                  ? "bg-rose-500/25 text-rose-300 border border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.3)]"
                  : "text-slate-400 hover:text-rose-300"
              )}
            >
              Despesas
            </button>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-3xl bg-slate-800/50 border border-white/10 flex items-center justify-center text-slate-400">
              <Wallet className="h-7 w-7" />
            </div>
            <p className="text-sm font-bold text-white">Nenhuma transação encontrada</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Não há lançamentos registrados para este período com o filtro selecionado.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const squircle = getCategorySquircle(tx.category?.name, tx.type);
              const IconComponent = squircle.icon;
              const dateObj = new Date(tx.date);
              const formattedDate = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

              return (
                <div
                  key={tx.id}
                  className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border border-white/5 bg-[#07131D]/80 hover:bg-[#0A1A27]/90 hover:border-white/15 transition-all duration-200 shadow-sm"
                >
                  {/* Lado Esquerdo: Ícone Squircle 3D + Título + Subtítulo */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      className={cn(
                        "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border shadow-md transition-transform duration-300 group-hover:scale-105",
                        squircle.bg
                      )}
                    >
                      <IconComponent className="h-5 w-5 stroke-[2.2]" />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-white truncate group-hover:text-emerald-300 transition-colors">
                          {tx.description}
                        </span>
                        {tx.category && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                            {tx.category.name}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap">
                        <span>{formattedDate}</span>
                        <span>•</span>
                        {tx.bankAccount ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Landmark className="h-3 w-3" />
                            {tx.bankAccount.name}
                          </span>
                        ) : tx.creditCard ? (
                          <span className="flex items-center gap-1 text-purple-400">
                            <CardIcon className="h-3 w-3" />
                            {tx.creditCard.name}
                          </span>
                        ) : (
                          <span>Carteira</span>
                        )}
                        <span>•</span>
                        <span className={cn(
                          "px-2 py-0.2 rounded-full text-[10px] font-bold border",
                          isCompletedLikeStatus(tx.status)
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        )}>
                          {isCompletedLikeStatus(tx.status) ? 'Pago' : 'Pendente'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lado Direito: Valor Luminoso + Ações Rápidas */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                    <span
                      className={cn(
                        "text-base sm:text-lg font-black tracking-tight",
                        isIncome
                          ? "text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                          : "text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.35)]"
                      )}
                    >
                      {isIncome ? '+ ' : '- '}R$ {Math.abs(tx.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
                        onClick={() => handleEdit(tx)}
                        title="Editar transação"
                      >
                        <Edit className="w-4 h-4 text-cyan-400" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        onClick={() => handleDelete(tx.id)}
                        title="Excluir transação"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
