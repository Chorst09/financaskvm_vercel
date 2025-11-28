'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Wallet } from 'lucide-react';

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { accounts, loading, error, addAccount } = useBankAccounts();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    accountNumber: '',
    accountType: 'corrente' as 'corrente' | 'poupança' | 'investimento',
    balance: '',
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

    const success = await addAccount(
      formData.name,
      formData.accountNumber,
      formData.accountType,
      parseFloat(formData.balance) || 0
    );

    if (success) {
      setFormData({
        name: '',
        accountNumber: '',
        accountType: 'corrente',
        balance: '',
      });
      setShowForm(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="w-full p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Contas Bancárias</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">Gerencie suas contas</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          <span>Nova Conta</span>
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Nova Conta Bancária</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nome da Conta</label>
                  <Input
                    type="text"
                    placeholder="Ex: Conta Corrente"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Número da Conta</label>
                  <Input
                    type="text"
                    placeholder="Ex: 123456"
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Tipo</label>
                  <select
                    value={formData.accountType}
                    onChange={(e) => setFormData({ ...formData, accountType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="corrente">Corrente</option>
                    <option value="poupança">Poupança</option>
                    <option value="investimento">Investimento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Saldo Inicial</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    value={formData.balance}
                    onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" className="w-full sm:w-auto">Adicionar</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="w-full sm:w-auto">
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 sm:gap-7 lg:gap-10">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-2 border-green-200 dark:border-green-800 shadow-md">
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base font-semibold text-green-700 dark:text-green-400 flex items-center gap-2">
              <Wallet className="h-4 w-4 sm:h-5 sm:w-5" />
              Saldo Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-green-700 dark:text-green-400 break-words">
              R$ {totalBalance.toFixed(2)}
            </div>
            <p className="text-xs sm:text-sm text-green-600 dark:text-green-500 mt-1 sm:mt-2">Soma de todas as contas</p>
          </CardContent>
        </Card>

        {accounts.map((account) => (
          <Card key={account.id} className="hover:shadow-xl transition-all duration-200 border-2 hover:border-primary/50">
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base sm:text-lg font-semibold truncate">{account.name}</CardTitle>
                  <CardDescription className="text-xs sm:text-sm capitalize mt-1">{account.accountType}</CardDescription>
                </div>
                <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-3">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Número</p>
                  <p className="font-mono text-sm sm:text-base mt-1 break-all">{account.accountNumber}</p>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">Saldo</p>
                  <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400 mt-1 break-words">
                    R$ {account.balance.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {accounts.length === 0 && !showForm && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-gray-500">
              Nenhuma conta cadastrada ainda
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
