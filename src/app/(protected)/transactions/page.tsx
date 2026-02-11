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
import { Plus, ChevronLeft, ChevronRight, Edit, Trash2, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function Transactions() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { transactions, loading, error, addTransaction, editTransaction, removeTransaction } = useTransactions();
  const { allCategories, getCategoriesByType } = useAllCategories();
  const { accounts } = useBankAccounts();
  const { cards } = useCreditCards();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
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
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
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

  // Calcular totais
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Suas Transações</h1>
        </div>
        <Button 
          onClick={() => setShowForm(!showForm)} 
          className="gap-2 bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          <span className="sm:inline">Adicionar Nova</span>
        </Button>
      </div>

      {/* Seletor de Mês */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-slate-700">
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePreviousMonth}
          className="text-blue-600 dark:text-green-500 hover:text-blue-700 dark:hover:text-green-400 hover:bg-blue-100 dark:hover:bg-slate-700"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <span className="text-slate-900 dark:text-white text-lg font-medium min-w-[200px] text-center">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNextMonth}
          className="text-blue-600 dark:text-white hover:text-blue-700 dark:hover:text-gray-300 hover:bg-blue-100 dark:hover:bg-slate-700"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Cards de Totais */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-600 dark:to-green-700 border-green-200 dark:border-green-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 dark:text-white text-sm font-medium">Total de Receitas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              R$ {totalIncome.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-600 dark:to-red-700 border-red-200 dark:border-red-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 dark:text-white text-sm font-medium">Total de Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              R$ {totalExpenses.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-600 dark:to-blue-700 border-blue-200 dark:border-blue-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 dark:text-white text-sm font-medium">Saldo do Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl sm:text-3xl font-bold ${balance >= 0 ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300'}`}>
              R$ {balance.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={handleCloseForm}>
        <DialogContent className="bg-white dark:bg-slate-900 border-border dark:border-slate-700 text-foreground dark:text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {editingTransaction ? 'Editar Transação' : 'Adicionar Nova Transação'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground dark:text-gray-400">
              {editingTransaction ? 'Atualize os detalhes da transação.' : 'Preencha os detalhes da nova transação.'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-white">Descrição</Label>
              <Input
                id="description"
                type="text"
                placeholder="Ex: Almoço, Salário"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-gray-500"
                required
              />
            </div>

            {/* Valor */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-white">Valor (R$)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-gray-500"
                required
              />
            </div>

            {/* Tipo */}
            <div className="space-y-2">
              <Label className="text-white">Tipo</Label>
              <RadioGroup
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense', categoryName: '' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" className="border-white text-blue-600" />
                  <Label htmlFor="expense" className="text-white cursor-pointer">Despesa</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" className="border-white text-blue-600" />
                  <Label htmlFor="income" className="text-white cursor-pointer">Receita</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label className="text-white">Status</Label>
              <RadioGroup
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as 'completed' | 'pending' })}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="completed" id="completed" className="border-white text-blue-600" />
                  <Label htmlFor="completed" className="text-white cursor-pointer">Pago</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pending" id="pending" className="border-white text-blue-600" />
                  <Label htmlFor="pending" className="text-white cursor-pointer">Pendente</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Categoria */}
            <div className="space-y-2">
              <Label htmlFor="category" className="text-white">Categoria</Label>
              <select
                id="category"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-700 rounded-md bg-slate-800 text-white"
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
              <Label htmlFor="bankAccount" className="text-white">Conta Bancária Associada (Opcional)</Label>
              <select
                id="bankAccount"
                value={formData.bankAccountId}
                onChange={(e) => setFormData({ ...formData, bankAccountId: e.target.value, creditCardId: '' })}
                className="w-full px-3 py-2 border border-slate-700 rounded-md bg-slate-800 text-white"
              >
                <option value="">Nenhuma</option>
                {accounts?.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Cartão de Crédito Associado */}
            <div className="space-y-2">
              <Label htmlFor="creditCard" className="text-white">Cartão de Crédito Associado (Opcional)</Label>
              <select
                id="creditCard"
                value={formData.creditCardId}
                onChange={(e) => setFormData({ ...formData, creditCardId: e.target.value, bankAccountId: '' })}
                className="w-full px-3 py-2 border border-slate-700 rounded-md bg-slate-800 text-white"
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
              <Label htmlFor="travel" className="text-white">Viagem Associada (Opcional)</Label>
              <select
                id="travel"
                value={formData.travelId}
                onChange={(e) => setFormData({ ...formData, travelId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-700 rounded-md bg-slate-800 text-white"
              >
                <option value="">Nenhuma viagem</option>
              </select>
              <Button
                type="button"
                variant="outline"
                className="w-full mt-2 border-slate-700 text-white hover:bg-slate-800"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Viagem/Lazer
              </Button>
            </div>

            {/* Data */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-white">Data</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white"
                required
              />
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <Button 
                type="submit" 
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
              >
                {editingTransaction ? 'Atualizar Transação' : 'Adicionar Transação'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Histórico de Transações */}
      <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 border-blue-200 dark:border-slate-700">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <CardTitle className="text-slate-900 dark:text-white">Histórico de Transações</CardTitle>
              <CardDescription className="text-slate-700 dark:text-gray-400">
                Visualize e gerencie suas receitas e despesas do mês selecionado.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={transactionTypeFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('all')}
                className={transactionTypeFilter === 'all' ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-300 dark:border-slate-600 text-slate-700 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-slate-700'}
              >
                Todos
              </Button>
              <Button
                variant={transactionTypeFilter === 'income' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('income')}
                className={transactionTypeFilter === 'income' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 dark:border-slate-600 text-slate-700 dark:text-gray-400 hover:bg-green-50 dark:hover:bg-slate-700'}
              >
                Receitas
              </Button>
              <Button
                variant={transactionTypeFilter === 'expense' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTransactionTypeFilter('expense')}
                className={transactionTypeFilter === 'expense' ? 'bg-red-600 hover:bg-red-700' : 'border-red-300 dark:border-slate-600 text-slate-700 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-slate-700'}
              >
                Despesas
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8 text-slate-600 dark:text-gray-400">
              Nenhuma transação registrada neste mês
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-blue-200 dark:border-slate-700 bg-blue-50 dark:bg-slate-800/50">
                    <th className="text-left py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Data</th>
                    <th className="text-left py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Descrição</th>
                    <th className="text-left py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Categoria</th>
                    <th className="text-left py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Conta/Cartão</th>
                    <th className="text-left py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Status</th>
                    <th className="text-right py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Valor</th>
                    <th className="text-center py-3 px-4 text-slate-900 dark:text-slate-300 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-blue-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <td className="py-4 px-4 text-slate-700 dark:text-gray-300">
                        {new Date(transaction.date).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-4 px-4 text-slate-900 dark:text-white font-medium">
                        {transaction.description}
                      </td>
                      <td className="py-4 px-4">
                        {transaction.category ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 text-xs">
                            <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-500"></span>
                            {transaction.category.name}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-gray-500 text-sm">-</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        {transaction.bankAccount ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-xs">
                            <span className="w-2 h-2 rounded-full bg-green-600 dark:bg-green-500"></span>
                            {transaction.bankAccount.name}
                          </span>
                        ) : transaction.creditCard ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 text-xs">
                            <span className="w-2 h-2 rounded-full bg-purple-600 dark:bg-purple-500"></span>
                            {transaction.creditCard.name}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-gray-500 text-sm">-</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          transaction.status === 'completed'
                            ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400'
                            : 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400'
                        }`}>
                          {transaction.status === 'completed' ? 'Pago' : 'Pendente'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`font-bold ${
                          transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-slate-900 dark:text-white'
                        }`}>
                          R$ {Math.abs(transaction.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600 dark:text-gray-400 hover:text-blue-700 dark:hover:text-white hover:bg-blue-100 dark:hover:bg-slate-600"
                            onClick={() => handleEdit(transaction)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 dark:text-gray-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-slate-600"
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
