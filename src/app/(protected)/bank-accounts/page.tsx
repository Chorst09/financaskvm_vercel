'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Wallet, Edit, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { BankLogo } from '@/components/layout/BankLogo';
import { getBankColors, detectBankLogoKey } from '@/lib/bank-colors';
import { cn } from '@/lib/utils';

interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  updatedAt: string;
  logoKey?: string;
  photoUrl?: string;
}

export default function BankAccounts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { accounts, loading, error, addAccount } = useBankAccounts();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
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

  const handleOpenFormForAdd = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      accountNumber: '',
      accountType: 'corrente',
      balance: '',
    });
    setShowForm(true);
  };

  const handleOpenFormForEdit = (account: BankAccount) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      accountNumber: account.accountNumber,
      accountType: account.accountType as any,
      balance: account.balance.toString(),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingAccount) {
      // Atualizar conta existente
      const response = await fetch(`/api/bank-accounts/${editingAccount.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          accountType: formData.accountType,
          balance: parseFloat(formData.balance) || 0,
        }),
      });

      if (response.ok) {
        toast({ title: "Conta atualizada", description: "A conta foi atualizada com sucesso." });
        window.location.reload(); // Recarregar para atualizar a lista
      } else {
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível atualizar a conta." });
      }
    } else {
      // Adicionar nova conta
      const success = await addAccount(
        formData.name,
        formData.accountNumber,
        formData.accountType,
        parseFloat(formData.balance) || 0
      );

      if (success) {
        toast({ title: "Conta adicionada", description: "A conta foi criada com sucesso." });
      }
    }

    setFormData({
      name: '',
      accountNumber: '',
      accountType: 'corrente',
      balance: '',
    });
    setShowForm(false);
    setEditingAccount(null);
  };

  const handleDeleteAccount = async (id: string) => {
    const response = await fetch(`/api/bank-accounts/${id}`, {
      method: 'DELETE',
    });

    if (response.ok) {
      toast({ title: "Conta excluída", description: "A conta foi removida com sucesso." });
      window.location.reload();
    } else {
      toast({ variant: "destructive", title: "Erro", description: "Não foi possível excluir a conta." });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Contas Bancárias</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">Gerencie suas contas</p>
        </div>
        <Button onClick={handleOpenFormForAdd} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          <span>Nova Conta</span>
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}</DialogTitle>
            <DialogDescription>
              {editingAccount ? 'Atualize os dados da conta bancária.' : 'Preencha os dados da nova conta bancária.'}
            </DialogDescription>
          </DialogHeader>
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
                  disabled={!!editingAccount}
                  className={editingAccount ? 'bg-muted' : ''}
                />
                {editingAccount && (
                  <p className="text-xs text-muted-foreground mt-1">O número da conta não pode ser alterado</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tipo</label>
                <select
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value as any })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="corrente">Corrente</option>
                  <option value="poupança">Poupança</option>
                  <option value="investimento">Investimento</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  {editingAccount ? 'Saldo Atual' : 'Saldo Inicial'}
                </label>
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
              <Button type="submit" className="w-full sm:w-auto">
                {editingAccount ? 'Atualizar' : 'Adicionar'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="w-full sm:w-auto">
                Cancelar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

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

        {accounts.map((account) => {
          const logoKey = account.logoKey || detectBankLogoKey(account.name);
          const colors = getBankColors(account.name);
          
          return (
            <Card 
              key={account.id} 
              className={cn(
                "hover:shadow-xl transition-all duration-200 border-2 overflow-hidden",
                colors.border,
                "hover:border-primary/50"
              )}
            >
              <div className={cn("h-2 bg-gradient-to-r", colors.from, colors.to)} />
              <CardHeader className="pb-2 sm:pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <BankLogo 
                      logoKey={logoKey} 
                      photoUrl={account.photoUrl}
                      className="w-6 h-6 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base sm:text-lg font-semibold truncate">{account.name}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm capitalize mt-1">{account.accountType}</CardDescription>
                    </div>
                  </div>
                  <Wallet className={cn("w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0", colors.text)} />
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
                    {account.updatedAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Atualizado em {formatDate(account.updatedAt)}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenFormForEdit(account as any)}
                      className="flex-1"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir a conta "{account.name}"? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteAccount(account.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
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
